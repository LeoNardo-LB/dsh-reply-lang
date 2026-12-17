/**
 * dsh-reply-lang host half: two fixed system-prompt sentences (head/tail), a
 * dedicated reminder message of our own source kind (injected through
 * agent/pre-step, not the shared runtime-context snapshot), an optional
 * read-only stats route for the settings page, and a volatile-aware enable switch.
 */
import { randomUUID } from 'node:crypto'
import { normalizeConfig } from './config.ts'
import { Config } from './config.ts'
import { detectSystemLanguage, resolveLang } from './locale.ts'
import { decideReminder, isDrifting, renderSystemText } from './injector.ts'
import { ReminderExemption } from './exemption.ts'
import { scanSession, subagentLabelOf } from './session-scan.ts'
import { StatsCollector } from './stats.ts'
import type { TemplateVars } from './templates.ts'

export const name = 'dsh-reply-lang'
export const inject = ['systemPrompt']
export { Config }

/** Read-only JSON endpoint the settings page polls (GET/HEAD only). */
export const STATS_PATH = '/plugins/dsh-reply-lang/stats'
/** source.kind of our standalone reminder message (never DSH runtime-context). */
export const REMINDER_SOURCE = 'reply-lang-reminder'

interface Contribution { name: string; order: number; text: string | ((context?: unknown) => string) }
interface SystemPromptLike {
  section(def: Contribution): () => void
}
interface WebServerLike {
  register(route: { kind: 'exact'; path: string; resource: (request: unknown) => Response }): () => void
}
/** The host sessionTitle service (title snapshot projection). */
interface SessionTitleLike {
  get(session: unknown): { title?: unknown } | undefined
}
/** Minimal structural view of the Cordis context we touch. */
export interface HostContext {
  systemPrompt: SystemPromptLike
  webServer?: WebServerLike
  effect(setup: () => (() => void) | void, label?: string): void
  on(event: string, listener: (...args: any[]) => any, options?: { prepend?: boolean }): () => void
  inject(deps: string[], callback: (scope: HostContext & { webServer: WebServerLike } & { sessionTitle?: SessionTitleLike }) => void): void
}

function mount(ctx: HostContext, systemText: () => string): Array<() => void> {
  const disposers: Array<() => void> = []
  try {
    // Earliest behaviour instruction the model reads.
    disposers.push(ctx.systemPrompt.section({ name: 'reply-lang-head', order: -90, text: systemText }))
    // Last line of the system prompt, after DEPLOYMENT_PERSONA_SUFFIX (10200).
    disposers.push(ctx.systemPrompt.section({ name: 'reply-lang-tail', order: 10250, text: systemText }))
  } catch (error) {
    for (const dispose of disposers) { try { dispose() } catch { /* best effort */ } }
    throw error
  }
  return disposers
}

function sessionIdOf(session: unknown): string {
  if (session === null || typeof session !== 'object') return ''
  const id = (session as { id?: unknown }).id
  return typeof id === 'string' ? id : ''
}

interface PreStepPayload { agent?: { session?: unknown }; session?: unknown; signal?: { aborted?: boolean } }
interface PreStepDecision { kind?: string; messages?: unknown[] }

export function apply(ctx: HostContext, config: unknown): void {
  const collector = new StatsCollector()
  const exemption = new ReminderExemption()
  const read = () => normalizeConfig(config)

  // Session titles for the stats panel: the host folds them from the log; we
  // only read the snapshot. Kept optional so a host without the service still works.
  let titleOf: ((session: unknown) => string) | null = null
  ctx.inject(['sessionTitle'], (scope) => {
    const service = scope.sessionTitle
    if (service === undefined) return
    titleOf = (session: unknown): string => {
      try {
        const snapshot = service.get(session)
        return snapshot !== undefined && snapshot !== null && typeof snapshot.title === 'string' ? snapshot.title : ''
      } catch {
        return ''
      }
    }
  })
  const vars = (): TemplateVars => {
    const cfg = read()
    return { thinking: resolveLang(cfg.thinkingLang).native, reply: resolveLang(cfg.replyLang).native }
  }

  // Our own reminder message: appended to this step's admitted messages as a
  // standalone user/message with our own source.kind — not merged into DSH's
  // runtime-context snapshot (which carries working-directory, sandbox, ...).
  const preStep = async (payload: PreStepPayload, next: () => Promise<PreStepDecision>): Promise<PreStepDecision> => {
    const decision = await next()
    try {
      if (decision.kind === 'reject' || payload.signal?.aborted === true) return decision
      const cfg = read()
      const session = payload.session ?? payload.agent?.session
      if (session === undefined) return decision
      const thinking = resolveLang(cfg.thinkingLang)
      const reply = resolveLang(cfg.replyLang)
      const view = scanSession(session, thinking.code, reply.code)
      const base = decideReminder(view, cfg, { thinking: thinking.native, reply: reply.native })
      const sessionId = sessionIdOf(session)
      const gate = exemption.decide(sessionId, isDrifting(view, cfg), base, cfg.exemptAfter)
      // Subagent-origin sessions never get a session/title; fall back to the
      // label on their subagent/descriptor event (the name the UI shows).
      const hostTitle = titleOf !== null ? titleOf(session) : ''
      const title = hostTitle !== '' ? hostTitle : (subagentLabelOf(session) ?? '')
      const reported = gate.exempt ? { ...base, strength: 'none' as const } : base
      collector.record(sessionId, view, reported, cfg.mode, Date.now(), title)
      if (!gate.emit) return decision
      const message = {
        id: randomUUID(),
        role: 'user',
        content: [{ type: 'text', text: `<system-reminder>\n${base.text}\n</system-reminder>` }],
        source: {
          kind: REMINDER_SOURCE,
          form: 'snapshot',
          sections: [{ name: REMINDER_SOURCE, text: base.text }],
        },
      }
      return { ...decision, messages: [...(decision.messages ?? []), message] }
    } catch {
      return decision
    }
  }

  let active: Array<() => void> = []
  const disposeAll = (): void => {
    const previous = active
    active = []
    for (const dispose of previous) { try { dispose() } catch { /* best effort */ } }
  }
  const sync = (): void => {
    if (read().enabled) {
      if (active.length === 0) {
        active = mount(ctx, () => renderSystemText(read(), vars()))
        active.push(ctx.on('agent/pre-step', preStep, { prepend: true }))
      }
    } else {
      disposeAll()
    }
  }

  ctx.effect(() => {
    sync()
    return disposeAll
  }, 'reply-lang.registrations()')

  // `enabled` and the texts are volatile: the Host mutates them in place and
  // fires this event instead of re-running apply().
  ctx.effect(() => ctx.on('loader/volatile-update', sync), 'reply-lang.volatile()')

  // Stats for the settings page; stays inactive in profiles without a web server.
  ctx.inject(['webServer'], (scope) => {
    scope.effect(() => scope.webServer.register({
      kind: 'exact',
      path: STATS_PATH,
      resource: () => new Response(
        JSON.stringify(collector.snapshot(detectSystemLanguage())),
        { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } },
      ),
    }), 'reply-lang.stats()')
  })
}

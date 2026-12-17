/**
 * dsh-reply-lang host half: two fixed system-prompt sentences (head/tail),
 * one runtime-snapshot reminder whose stamp changes only as often as the
 * configured mode injects, an optional read-only stats route for the settings
 * page, and a volatile-aware enable switch.
 */
import { normalizeConfig } from './config.ts'
import { Config } from './config.ts'
import { detectSystemLanguage, resolveLang } from './locale.ts'
import { decideReminder, isDrifting, reminderWithStrength, renderSystemText } from './injector.ts'
import { ReminderExemption } from './exemption.ts'
import { scanSession, subagentLabelOf } from './session-scan.ts'
import { StatsCollector } from './stats.ts'
import type { TemplateVars } from './templates.ts'

export const name = 'dsh-reply-lang'
export const inject = ['systemPrompt']
export { Config }

/** Read-only JSON endpoint the settings page polls (GET/HEAD only). */
export const STATS_PATH = '/plugins/dsh-reply-lang/stats'

interface Contribution { name: string; order: number; text: string | ((context?: unknown) => string) }
interface SystemPromptLike {
  section(def: Contribution): () => void
  context(def: Contribution): () => void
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
  on(event: string, listener: () => void): () => void
  inject(deps: string[], callback: (scope: HostContext & { webServer: WebServerLike } & { sessionTitle?: SessionTitleLike }) => void): void
}

function mount(ctx: HostContext, systemText: () => string, reminderFor: (context: unknown) => string): Array<() => void> {
  const disposers: Array<() => void> = []
  try {
    // Earliest behaviour instruction the model reads.
    disposers.push(ctx.systemPrompt.section({ name: 'reply-lang-head', order: -90, text: systemText }))
    // Last line of the system prompt, after DEPLOYMENT_PERSONA_SUFFIX (10200).
    disposers.push(ctx.systemPrompt.section({ name: 'reply-lang-tail', order: 10250, text: systemText }))
    // Closes the runtime snapshot: the last thing before generation.
    disposers.push(ctx.systemPrompt.context({ name: 'reply-lang-reminder', order: 250, text: reminderFor }))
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

  const reminderFor = (context: unknown): string => {
    const cfg = read()
    const assembly = context as { session?: unknown; agent?: { session?: unknown } } | null | undefined
    const session = assembly?.session ?? assembly?.agent?.session
    const thinking = resolveLang(cfg.thinkingLang)
    const reply = resolveLang(cfg.replyLang)
    const view = scanSession(session, thinking.code, reply.code)
    const vars = { thinking: thinking.native, reply: reply.native }
    const base = decideReminder(view, cfg, vars)
    // Consecutive-failure exemption: after N ineffective strongest reminders
    // this session goes silent until the model returns to the target language.
    const sessionId = sessionIdOf(session)
    const strength = exemption.decide(sessionId, isDrifting(view, cfg), base.strength, cfg.exemptAfter)
    const decision = strength === base.strength ? base : reminderWithStrength(view, cfg, vars, strength)
    // Subagent-origin sessions never get a session/title; fall back to the
    // label on their subagent/descriptor event (the name the UI shows).
    const hostTitle = titleOf !== null ? titleOf(session) : ''
    const title = hostTitle !== '' ? hostTitle : (subagentLabelOf(session) ?? '')
    collector.record(sessionId, view, decision, cfg.mode, Date.now(), title)
    return decision.text
  }

  let active: Array<() => void> = []
  const disposeAll = (): void => {
    const previous = active
    active = []
    for (const dispose of previous) { try { dispose() } catch { /* best effort */ } }
  }
  const sync = (): void => {
    if (read().enabled) {
      if (active.length === 0) active = mount(ctx, () => renderSystemText(read(), vars()), reminderFor)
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

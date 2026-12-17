/**
 * Injection decision: which reminder text the runtime snapshot carries for
 * the step about to run. The first line is a stamp that changes exactly as
 * often as the chosen mode injects; DSH's snapshot deduplication (deep-equal
 * against the retained snapshot) then appends the reminder once per stamp and
 * skips it on every step in between.
 */
import { renderTemplate } from './templates.ts'
import type { TemplateVars } from './templates.ts'
import type { Decision, ResolvedConfig, SessionView, Strength } from './types.ts'

export function stampFor(view: SessionView, cfg: ResolvedConfig): string {
  switch (cfg.mode) {
    case 'session-once': return '会话'
    case 'per-step': return '步 ' + String(view.seq)
    case 'every-n': return '批次 ' + String(Math.floor(view.stepInTurn / cfg.everyN))
    case 'adaptive':
    case 'per-turn':
    default: return '回合 ' + String(view.turnBoundarySeq ?? 0)
  }
}

/** Adaptive mode downgrades to the short reminder while the reasoning stays
 * on target and escalates to strong + correction once it drifts. */
export function strengthFor(view: SessionView, cfg: ResolvedConfig): Strength {
  if (cfg.mode !== 'adaptive') return 'strong'
  const ratio = view.lastReasoningBeforeTurn?.ratio
  return ratio !== null && ratio !== undefined && ratio < cfg.driftThreshold ? 'strong+correction' : 'short'
}

function bodyFor(strength: Strength, cfg: ResolvedConfig, vars: TemplateVars): string {
  if (strength === 'short') return renderTemplate(cfg.shortText, vars)
  const strong = renderTemplate(cfg.strongText, vars)
  return strength === 'strong+correction' ? strong + '\n\n' + renderTemplate(cfg.correctionText, vars) : strong
}

export function decideReminder(view: SessionView, cfg: ResolvedConfig, vars: TemplateVars): Decision {
  const stamp = stampFor(view, cfg)
  const strength = strengthFor(view, cfg)
  return { text: '（语言提醒 · ' + stamp + '）\n' + bodyFor(strength, cfg, vars), strength, stamp }
}

/** The two fixed sentences placed at the head and tail of the system prompt. */
export function renderSystemText(cfg: ResolvedConfig, vars: TemplateVars): string {
  return renderTemplate(cfg.systemText, vars)
}

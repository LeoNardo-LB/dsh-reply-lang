import { describe, expect, it } from 'vitest'
import { decideReminder, otherShare, reminderWithStrength, renderSystemText, stampFor, strengthFor } from '../src/injector.ts'
import { normalizeConfig } from '../src/config.ts'
import { DEFAULT_TEXTS, renderTemplate } from '../src/templates.ts'
import { StatsCollector } from '../src/stats.ts'
import type { SessionView } from '../src/types.ts'

const vars = { thinking: '简体中文', reply: '简体中文' }
const view = (patch: Partial<SessionView> = {}): SessionView => ({
  seq: 10, turnBoundarySeq: 3, stepInTurn: 2, lastAssistant: null, lastReasoningAny: null, ...patch,
})
const cfg = (patch: Partial<ReturnType<typeof normalizeConfig>> = {}) => ({ ...normalizeConfig({}), ...patch })

describe('stamps change exactly as often as the mode injects', () => {
  it('per-turn: same stamp for every step of one turn, new stamp per user message', () => {
    const c = cfg({ mode: 'per-turn' })
    expect(stampFor(view({ seq: 10, turnBoundarySeq: 3 }), c)).toBe(stampFor(view({ seq: 40, turnBoundarySeq: 3 }), c))
    expect(stampFor(view({ seq: 50, turnBoundarySeq: 41 }), c)).not.toBe(stampFor(view({ seq: 40, turnBoundarySeq: 3 }), c))
  })
  it('per-step: a different stamp on every step', () => {
    expect(stampFor(view({ seq: 10 }), cfg({ mode: 'per-step' }))).not.toBe(stampFor(view({ seq: 11 }), cfg({ mode: 'per-step' })))
  })
  it('session-once: the same text forever', () => {
    const c = cfg({ mode: 'session-once' })
    expect(decideReminder(view({ seq: 1 }), c, vars).text).toBe(decideReminder(view({ seq: 999, turnBoundarySeq: 500, stepInTurn: 7 }), c, vars).text)
  })
  it('every-n: one batch per N completed steps in the turn', () => {
    const c = cfg({ mode: 'every-n', everyN: 2 })
    expect(stampFor(view({ stepInTurn: 0 }), c)).toBe(stampFor(view({ stepInTurn: 1 }), c))
    expect(stampFor(view({ stepInTurn: 2 }), c)).not.toBe(stampFor(view({ stepInTurn: 1 }), c))
  })
})

describe('strength', () => {
  it('is strong for every non-adaptive mode', () => {
    for (const mode of ['session-once', 'per-turn', 'per-step', 'every-n'] as const) {
      expect(strengthFor(view(), cfg({ mode }))).toBe('strong')
    }
  })
  it('adaptive starts short with no history and stays short while on target', () => {
    expect(strengthFor(view(), cfg())).toBe('short')
    expect(strengthFor(view({ lastAssistant: { seq: 9, reasoning: { target: 0, other: 0, ratio: null }, reply: null } }), cfg())).toBe('short')
    expect(strengthFor(view({ lastAssistant: { seq: 9, reasoning: { target: 70, other: 30, ratio: 0.7 }, reply: null } }), cfg())).toBe('short')
  })
  it('adaptive escalates when the other-language share exceeds the threshold and appends the correction', () => {
    const lastAssistant = { seq: 9, reasoning: { target: 1, other: 9, ratio: 0.1 }, reply: null }
    expect(otherShare(lastAssistant.reasoning)).toBeCloseTo(0.9)
    expect(strengthFor(view({ lastAssistant }), cfg())).toBe('strong+correction')
    const text = decideReminder(view({ lastAssistant }), cfg(), vars).text
    expect(text).toContain('【语言纠正】')
    expect(text).toContain('【思考语言·强制要求】')
    expect(text.startsWith('（语言提醒 · 回合 3）')).toBe(true)
  })
  it('adaptive also watches the visible reply text, independent of the reasoning', () => {
    const lastAssistant = { seq: 9, reasoning: { target: 9, other: 1, ratio: 0.9 }, reply: { target: 1, other: 9, ratio: 0.1 } }
    expect(strengthFor(view({ lastAssistant }), cfg())).toBe('strong+correction')
  })
  it('triggers on the latest assistant message even inside the current turn', () => {
    const lastAssistant = { seq: 9, reasoning: { target: 1, other: 9, ratio: 0.1 }, reply: null }
    expect(strengthFor(view({ seq: 10, turnBoundarySeq: 3, stepInTurn: 2, lastAssistant }), cfg())).toBe('strong+correction')
    expect(strengthFor(view({ seq: 10, turnBoundarySeq: 3, stepInTurn: 2, lastAssistant: { ...lastAssistant, reasoning: { target: 9, other: 1, ratio: 0.9 } } }), cfg())).toBe('short')
  })
  it('renders a silent decision for the exempted strength', () => {
    const silent = reminderWithStrength(view(), cfg(), vars, 'none')
    expect(silent.strength).toBe('none')
    expect(silent.text).toBe('')
  })
  it('honours a custom threshold (strictly above, not equal)', () => {
    const lastAssistant = { seq: 9, reasoning: { target: 50, other: 50, ratio: 0.5 }, reply: null }
    expect(strengthFor(view({ lastAssistant }), cfg({ driftThreshold: 0.4 }))).toBe('strong+correction')
    expect(strengthFor(view({ lastAssistant }), cfg({ driftThreshold: 0.5 }))).toBe('short')
  })
})

describe('templates', () => {
  it('fills both placeholders and trims', () => {
    expect(renderTemplate('  用{{thinking}}思考，用{{ reply }}回复  ', vars)).toBe('用简体中文思考，用简体中文回复')
  })
  it('leaves unknown placeholders alone', () => {
    expect(renderTemplate('{{other}} stays', vars)).toBe('{{other}} stays')
  })
  it('system text renders for both languages independently', () => {
    expect(renderSystemText(cfg(), { thinking: '简体中文', reply: 'English' })).toBe('始终使用简体中文进行思考，使用English回复，无论用户使用什么语言。')
  })
})

describe('normalizeConfig', () => {
  it('applies defaults to an empty input', () => {
    const c = normalizeConfig(undefined)
    expect(c.mode).toBe('adaptive')
    expect(c.enabled).toBe(true)
    expect(c.everyN).toBe(5)
    expect(c.driftThreshold).toBe(0.4)
    expect(c.exemptAfter).toBe(3)
    expect(c.strongText).toBe(DEFAULT_TEXTS.strongText)
  })
  it('keeps the 0.4 default when the field is absent', () => {
    expect(normalizeConfig({}).driftThreshold).toBe(0.4)
  })
  it('reads through a root Volatile ref and per-field refs', () => {
    const root = normalizeConfig({ get: () => ({ mode: 'per-step' }) })
    expect(root.mode).toBe('per-step')
    const field = normalizeConfig({ enabled: { get: () => false }, mode: 'per-turn' })
    expect(field.enabled).toBe(false)
    expect(field.mode).toBe('per-turn')
  })
  it('rejects unknown modes and clamps numbers', () => {
    const c = normalizeConfig({ mode: 'sometimes', everyN: 1e9, driftThreshold: -5 })
    expect(c.mode).toBe('adaptive')
    expect(c.everyN).toBe(500)
    expect(c.driftThreshold).toBe(0)
  })
  it('keeps blank texts on their defaults', () => {
    expect(normalizeConfig({ shortText: '   ' }).shortText).toBe(DEFAULT_TEXTS.shortText)
  })
})

describe('StatsCollector', () => {
  it('keeps the session title and prefers a later non-empty one', () => {
    const collector = new StatsCollector()
    const decision = { text: '', strength: 'short' as const, stamp: 'x' }
    collector.record('s1', view(), decision, 'adaptive', 1, '')
    expect(collector.snapshot('zh').sessions[0]?.title).toBeUndefined()
    collector.record('s1', view(), decision, 'adaptive', 2, '语言插件讨论')
    expect(collector.snapshot('zh').sessions[0]?.title).toBe('语言插件讨论')
    collector.record('s1', view(), decision, 'adaptive', 3, '')
    expect(collector.snapshot('zh').sessions[0]?.title).toBe('语言插件讨论')
  })
  it('de-duplicates samples by reasoning seq and caps each list', () => {
    const collector = new StatsCollector()
    const decision = { text: '', strength: 'short' as const, stamp: 'x' }
    const same = view({ lastReasoningAny: { target: 1, other: 1, ratio: 0.5, seq: 5 } })
    collector.record('s1', same, decision, 'adaptive', 1)
    collector.record('s1', same, decision, 'adaptive', 2)
    expect(collector.snapshot('zh').sessions[0]?.samples).toHaveLength(1)
    expect(collector.snapshot('zh').sessions[0]?.decisions).toHaveLength(2)
    for (let i = 0; i < 30; i += 1) collector.record('s1', view({ lastReasoningAny: { target: 1, other: 0, ratio: 1, seq: 100 + i } }), decision, 'adaptive', 3 + i)
    const entry = collector.snapshot('zh').sessions[0]
    expect(entry?.samples).toHaveLength(20)
    expect(entry?.decisions).toHaveLength(20)
  })
  it('keeps only the most recent sessions and ignores empty ids', () => {
    const collector = new StatsCollector()
    const decision = { text: '', strength: 'short' as const, stamp: 'x' }
    for (let i = 0; i < 10; i += 1) collector.record('s' + String(i), view(), decision, 'per-turn', i)
    collector.record('', view(), decision, 'per-turn', 99)
    const sessions = collector.snapshot('en').sessions
    expect(sessions).toHaveLength(8)
    expect(sessions[0]?.id).toBe('s9')
    expect(sessions.at(-1)?.id).toBe('s2')
  })
})

import { describe, expect, it } from 'vitest'
import { scanSession, subagentLabelOf } from '../src/session-scan.ts'

const zh = (text: string) => ({ type: 'assistant/message', data: { message: { content: [{ type: 'reasoning', text }] } } })
const user = (text = '继续') => ({ type: 'user/message', data: { source: { kind: 'user' }, content: [{ type: 'text', text }] } })
const injected = (kind = 'runtime-context') => ({ type: 'user/message', data: { source: { kind }, content: [{ type: 'text', text: '<system-reminder>…' }] } })

/** 0 session · 1 user · 2 zh reasoning · 3 tool/call · 4 tool/result · 5 en reasoning · 6 step/end · 7 user · 8 step/start */
const EVENTS = [
  { type: 'session' },
  user(),
  zh('先读文件再决定'),
  { type: 'tool/call' },
  { type: 'tool/result' },
  zh('Now run the script and check the output'),
  { type: 'step/end' },
  user(),
  { type: 'step/start' },
]

/** Same as EVENTS but with DSH's per-step injected user/messages sprinkled in. */
const EVENTS_WITH_INJECTION = [
  { type: 'session' },
  user(),
  injected('agent-instructions'),
  injected('runtime-context'),
  zh('先读文件再决定'),
  injected('time-context'),
  { type: 'tool/call' },
  { type: 'tool/result' },
  zh('Now run the script and check the output'),
  injected('runtime-context'),
  { type: 'step/end' },
  { type: 'step/start' },
]

/** Mimics the real Session: `eventAt` is a prototype method that reads `this`,
 * so a detached call (lost `this`) must fail loudly in the scan. */
class FakeSession {
  events = EVENTS
  seq: number
  constructor(seq: number) {
    this.seq = seq
  }
  eventAt(i: number) {
    if (i < 0 || i >= this.events.length) throw new Error('out of range')
    return this.events[i]
  }
}

function sessionAt(seq: number): FakeSession {
  return new FakeSession(seq)
}

describe('scanSession', () => {
  it('finds the turn boundary, counts steps since it, and reports both reasoning views', () => {
    const view = scanSession(sessionAt(9), 'zh')
    expect(view.seq).toBe(9)
    expect(view.turnBoundarySeq).toBe(7)
    expect(view.stepInTurn).toBe(0)
    expect(view.lastAssistant?.seq).toBe(5)
    expect(view.lastAssistant?.reasoning?.ratio).toBe(0)
    expect(view.lastReasoningAny?.seq).toBe(5)
  })
  it('counts completed steps inside the first turn before any second user message', () => {
    const view = scanSession(sessionAt(6), 'zh')
    expect(view.turnBoundarySeq).toBe(1)
    expect(view.stepInTurn).toBe(2)
    expect(view.lastAssistant?.seq).toBe(5)
    expect(view.lastReasoningAny?.seq).toBe(5)
  })
  it('reads Chinese reasoning as on target', () => {
    const view = scanSession(sessionAt(3), 'zh')
    expect(view.stepInTurn).toBe(1)
    expect(view.lastReasoningAny?.ratio).toBe(1)
  })
  it('returns the empty view without a usable session', () => {
    const empty = { seq: 0, turnBoundarySeq: null, stepInTurn: 0, lastAssistant: null, lastReasoningAny: null }
    expect(scanSession(null, 'zh')).toEqual(empty)
    expect(scanSession({}, 'zh')).toEqual(empty)
    expect(scanSession({ seq: Number.NaN, eventAt: () => null }, 'zh')).toEqual(empty)
  })
  it('does not treat DSH-injected user/messages as turn boundaries', () => {
    const session = new FakeSession(EVENTS_WITH_INJECTION.length)
    session.events = EVENTS_WITH_INJECTION
    const view = scanSession(session, 'zh')
    expect(view.turnBoundarySeq).toBe(1)
    expect(view.stepInTurn).toBe(2)
  })
  it('reports the latest assistant message reply text against the reply language', () => {
    const events = [
      { type: 'session' },
      user(),
      { type: 'assistant/message', data: { message: { content: [{ type: 'reasoning', text: '思考中文' }, { type: 'text', text: 'Answer in English only' }] } } },
    ]
    const session: any = new FakeSession(events.length); session.events = events
    const v2 = scanSession(session, 'zh', 'en')
    expect(v2.lastAssistant?.seq).toBe(2)
    expect(v2.lastAssistant?.reasoning?.ratio).toBe(1)
    expect(v2.lastAssistant?.reply?.ratio).toBe(1)
  })
  it('reads the subagent descriptor label when no session/title exists', () => {
    const desc = { type: 'subagent/descriptor', seq: 0, data: { label: '独立复核试排简历事实与文字' } }
    const session: any = new FakeSession(2); session.events = [{ type: 'session' }, desc]
    expect(subagentLabelOf(session)).toBe('独立复核试排简历事实与文字')
    const main: any = new FakeSession(2); main.events = [{ type: 'session' }, user()]
    expect(subagentLabelOf(main)).toBeNull()
    expect(subagentLabelOf(null)).toBeNull()
  })
  it('survives eventAt throwing for some sequences', () => {
    const broken = new FakeSession(4)
    broken.eventAt = function (this: FakeSession, i: number) { if (i === 1) throw new Error('unreadable'); return this.events[i] }
    const view = scanSession(broken, 'zh')
    expect(view.turnBoundarySeq).toBeNull()
    expect(view.lastReasoningAny?.seq).toBe(2)
  })
})

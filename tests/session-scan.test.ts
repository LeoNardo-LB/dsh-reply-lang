import { describe, expect, it } from 'vitest'
import { scanSession } from '../src/session-scan.ts'

const zh = (text: string) => ({ type: 'assistant/message', data: { message: { content: [{ type: 'reasoning', text }] } } })

/** 0 session · 1 user · 2 zh reasoning · 3 tool/call · 4 tool/result · 5 en reasoning · 6 step/end · 7 user · 8 step/start */
const EVENTS = [
  { type: 'session' },
  { type: 'user/message' },
  zh('先读文件再决定'),
  { type: 'tool/call' },
  { type: 'tool/result' },
  zh('Now run the script and check the output'),
  { type: 'step/end' },
  { type: 'user/message' },
  { type: 'step/start' },
]

function sessionAt(seq: number) {
  return { seq, eventAt: (i: number) => { if (i < 0 || i >= EVENTS.length) throw new Error('out of range'); return EVENTS[i] } }
}

describe('scanSession', () => {
  it('finds the turn boundary, counts steps since it, and reports both reasoning views', () => {
    const view = scanSession(sessionAt(9), 'zh')
    expect(view.seq).toBe(9)
    expect(view.turnBoundarySeq).toBe(7)
    expect(view.stepInTurn).toBe(0)
    expect(view.lastReasoningBeforeTurn?.ratio).toBe(0)
    expect(view.lastReasoningAny?.seq).toBe(5)
  })
  it('counts completed steps inside the first turn before any second user message', () => {
    const view = scanSession(sessionAt(6), 'zh')
    expect(view.turnBoundarySeq).toBe(1)
    expect(view.stepInTurn).toBe(2)
    expect(view.lastReasoningBeforeTurn).toBeNull()
    expect(view.lastReasoningAny?.seq).toBe(5)
  })
  it('reads Chinese reasoning as on target', () => {
    const view = scanSession(sessionAt(3), 'zh')
    expect(view.stepInTurn).toBe(1)
    expect(view.lastReasoningAny?.ratio).toBe(1)
  })
  it('returns the empty view without a usable session', () => {
    const empty = { seq: 0, turnBoundarySeq: null, stepInTurn: 0, lastReasoningBeforeTurn: null, lastReasoningAny: null }
    expect(scanSession(null, 'zh')).toEqual(empty)
    expect(scanSession({}, 'zh')).toEqual(empty)
    expect(scanSession({ seq: Number.NaN, eventAt: () => null }, 'zh')).toEqual(empty)
  })
  it('survives eventAt throwing for some sequences', () => {
    const broken = { seq: 4, eventAt: (i: number) => { if (i === 1) throw new Error('unreadable'); return EVENTS[i] } }
    const view = scanSession(broken, 'zh')
    expect(view.turnBoundarySeq).toBeNull()
    expect(view.lastReasoningAny?.seq).toBe(2)
  })
})

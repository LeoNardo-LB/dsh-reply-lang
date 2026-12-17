import { describe, expect, it } from 'vitest'
import { ReminderExemption } from '../src/exemption.ts'
import type { Decision } from '../src/types.ts'

const d = (strength: Decision['strength'], text: string): Decision => ({ strength, text, stamp: 'stamp' })
const strong = (text: string) => d('strong+correction', text)

describe('ReminderExemption', () => {
  it('counts only reminders emitted while drifting; an on-target reminder does not count', () => {
    const gate = new ReminderExemption()
    expect(gate.decide('s', false, d('short', 'short-1'), 3)).toEqual({ emit: true, exempt: false })
    expect(gate.stateOf('s')?.attempts).toBe(0)
    expect(gate.decide('s', true, strong('strong-1'), 3).emit).toBe(true)
    expect(gate.stateOf('s')?.attempts).toBe(1)
  })
  it('exempts after three consecutive ineffective reminders of ANY strength', () => {
    const gate = new ReminderExemption()
    // A plain short reminder counts just like strong+correction.
    expect(gate.decide('s', true, d('short', 's1'), 3).emit).toBe(true)
    expect(gate.decide('s', true, d('short', 's2'), 3).emit).toBe(true)
    expect(gate.decide('s', true, d('short', 's3'), 3).emit).toBe(true)
    expect(gate.stateOf('s')?.attempts).toBe(3)
    expect(gate.decide('s', true, d('short', 's4'), 3)).toEqual({ emit: false, exempt: true })
  })
  it('repeats the same strongest reminder while drifting in adaptive mode', () => {
    const gate = new ReminderExemption()
    for (let i = 0; i < 3; i += 1) expect(gate.decide('s', true, strong('same text'), 3).emit).toBe(true)
    expect(gate.decide('s', true, strong('same text'), 3)).toEqual({ emit: false, exempt: true })
  })
  it('skips identical text for non-adaptive schedules (our own de-duplication)', () => {
    const gate = new ReminderExemption()
    expect(gate.decide('s', false, d('strong', 'same'), 3).emit).toBe(true)
    expect(gate.decide('s', false, d('strong', 'same'), 3).emit).toBe(false)
    expect(gate.decide('s', false, d('strong', 'next-turn'), 3).emit).toBe(true)
  })
  it('stays silent while exempt and recovers when the model is on target again', () => {
    const gate = new ReminderExemption()
    for (let i = 0; i < 3; i += 1) gate.decide('s', true, strong('S'), 3)
    expect(gate.decide('s', true, strong('S'), 3).exempt).toBe(true)
    expect(gate.decide('s', true, strong('S'), 3).emit).toBe(false)
    const recovered = gate.decide('s', false, d('short', 'short again'), 3)
    expect(recovered).toEqual({ emit: true, exempt: false })
    expect(gate.stateOf('s')?.attempts).toBe(0)
    expect(gate.stateOf('s')?.exempt).toBe(false)
    expect(gate.decide('s', true, strong('S2'), 3).emit).toBe(true)
    expect(gate.stateOf('s')?.attempts).toBe(1)
  })
  it('resets attempts when an output is on target before reaching the limit', () => {
    const gate = new ReminderExemption()
    gate.decide('s', true, strong('a'), 3)
    gate.decide('s', true, strong('b'), 3)
    expect(gate.stateOf('s')?.attempts).toBe(2)
    gate.decide('s', false, d('short', 'good'), 3)
    expect(gate.stateOf('s')?.attempts).toBe(0)
    expect(gate.stateOf('s')?.exempt).toBe(false)
  })
  it('limit 0 disables the exemption (text-identical reminders are; drifted text changes still emit)', () => {
    const gate = new ReminderExemption()
    expect(gate.decide('s', true, strong('S'), 0).emit).toBe(true)
    expect(gate.decide('s', true, strong('S'), 0).emit).toBe(false)
    expect(gate.stateOf('s')?.exempt).toBe(false)
    expect(gate.decide('s', true, strong('S2'), 0).emit).toBe(true)
  })
  it('keeps sessions independent', () => {
    const gate = new ReminderExemption()
    for (let i = 0; i < 3; i += 1) gate.decide('a', true, strong('a'), 3)
    expect(gate.decide('a', true, strong('a'), 3).exempt).toBe(true)
    expect(gate.decide('b', true, strong('b'), 3).emit).toBe(true)
    expect(gate.stateOf('b')?.exempt).toBe(false)
  })
})

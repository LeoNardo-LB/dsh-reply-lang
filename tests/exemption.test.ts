import { describe, expect, it } from 'vitest'
import { ReminderExemption } from '../src/exemption.ts'

describe('ReminderExemption', () => {
  it('exempts after three consecutive drifts following the strongest reminder', () => {
    const gate = new ReminderExemption()
    // First drift: no strongest reminder has gone out yet, so it is not a strike.
    expect(gate.decide('s', true, 'strong+correction', 3)).toBe('strong+correction')
    // Now the strongest reminder was just sent; three further drift outputs fail it.
    expect(gate.decide('s', true, 'strong+correction', 3)).toBe('strong+correction')
    expect(gate.decide('s', true, 'strong+correction', 3)).toBe('strong+correction')
    expect(gate.decide('s', true, 'strong+correction', 3)).toBe('none')
    expect(gate.decide('s', true, 'strong+correction', 3)).toBe('none')
    expect(gate.stateOf('s')?.exempt).toBe(true)
  })
  it('stays silent while drifting and recovers when the model is back on target', () => {
    const gate = new ReminderExemption()
    for (let i = 0; i < 4; i += 1) gate.decide('s', true, 'strong+correction', 3)
    expect(gate.decide('s', true, 'strong+correction', 3)).toBe('none')
    expect(gate.decide('s', false, 'short', 3)).toBe('short')
    expect(gate.stateOf('s')?.exempt).toBe(false)
    expect(gate.stateOf('s')?.strikes).toBe(0)
    // A later drift is handled as fresh: short → strong+correction.
    expect(gate.decide('s', true, 'strong+correction', 3)).toBe('strong+correction')
  })
  it('resets strikes when an output is on target before reaching the limit', () => {
    const gate = new ReminderExemption()
    gate.decide('s', true, 'strong+correction', 3)
    gate.decide('s', true, 'strong+correction', 3)
    gate.decide('s', true, 'strong+correction', 3)
    expect(gate.stateOf('s')?.strikes).toBe(2)
    gate.decide('s', false, 'short', 3)
    expect(gate.stateOf('s')?.strikes).toBe(0)
    expect(gate.decide('s', true, 'strong+correction', 3)).toBe('strong+correction')
  })
  it('applies to non-adaptive modes too (strong reminder repeats → exemption)', () => {
    const gate = new ReminderExemption()
    expect(gate.decide('s', true, 'strong', 3)).toBe('strong') // last was none, not counted
    expect(gate.decide('s', true, 'strong', 3)).toBe('strong') // strike 1
    expect(gate.decide('s', true, 'strong', 3)).toBe('strong') // strike 2
    expect(gate.decide('s', true, 'strong', 3)).toBe('none')   // strike 3 → exempt
  })
  it('limit 0 disables the exemption and clears bookkeeping', () => {
    const gate = new ReminderExemption()
    gate.decide('s', true, 'strong+correction', 3)
    expect(gate.decide('s', true, 'strong+correction', 0)).toBe('strong+correction')
    expect(gate.stateOf('s')).toBeUndefined()
  })
  it('keeps sessions independent', () => {
    const gate = new ReminderExemption()
    for (let i = 0; i < 4; i += 1) gate.decide('a', true, 'strong+correction', 3)
    expect(gate.decide('a', true, 'strong+correction', 3)).toBe('none')
    expect(gate.decide('b', true, 'strong+correction', 3)).toBe('strong+correction')
  })
})

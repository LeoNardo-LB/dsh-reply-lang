/**
 * Consecutive-failure exemption: once the strongest reminder has been sent and
 * the model still drifts for N consecutive assistant outputs, stop injecting
 * reminders for that session. Drifting is judged by the two language shares in
 * SessionView.lastAssistant; returning to the target language clears strikes
 * and the exemption, so a later drift starts fresh. In-memory, per Host process.
 */
import type { Strength } from './types.ts'

export interface ExemptionState {
  strikes: number
  exempt: boolean
  lastStrength: Strength
}

export const DEFAULT_EXEMPT_AFTER = 3

export class ReminderExemption {
  private readonly states = new Map<string, ExemptionState>()

  /**
   * Resolve the strength actually emitted for this assembly.
   * @param sessionId session key ('' skips bookkeeping).
   * @param drifted whether the latest assistant output is still off target.
   * @param base the strength the mode would use without exemption.
   * @param limit consecutive ineffective max reminders before exempting; <=0 disables.
   */
  decide(sessionId: string, drifted: boolean, base: Strength, limit: number): Strength {
    if (sessionId === '') return base
    if (!(limit > 0)) { this.states.delete(sessionId); return base }
    const state = this.states.get(sessionId) ?? { strikes: 0, exempt: false, lastStrength: 'none' as Strength }
    if (state.exempt) {
      if (!drifted) { state.exempt = false; state.strikes = 0 }
      else { state.lastStrength = 'none'; this.states.set(sessionId, state); return 'none' }
    } else if (drifted) {
      if (state.lastStrength === 'strong' || state.lastStrength === 'strong+correction') {
        state.strikes += 1
        if (state.strikes >= limit) state.exempt = true
      }
    } else {
      state.strikes = 0
    }
    const out: Strength = state.exempt ? 'none' : base
    state.lastStrength = out
    this.states.set(sessionId, state)
    return out
  }

  /** Test/diagnostic view. */
  stateOf(sessionId: string): ExemptionState | undefined { return this.states.get(sessionId) }
}

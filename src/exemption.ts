/**
 * Consecutive-failure exemption for the plugin's own reminder messages.
 *
 * Counting: every reminder emitted while the latest assistant output is
 * drifting counts as one attempt — regardless of its strength (short reminder
 * or strong+correction alike). After `limit` consecutive attempts the session
 * is exempted and we stop injecting. Any on-target output resets attempts;
 * while exempted it also clears the exemption so a later drift is handled
 * fresh. In-memory, per Host process.
 *
 * The gate also owns our own de-duplication now that reminders are standalone
 * messages instead of a DSH runtime-context snapshot: a reminder is emitted
 * when its text changed (or every drifting step in adaptive mode, which is
 * what the attempt counter is counting).
 */
import type { Decision } from './types.ts'

export interface ExemptionState {
  /** Reminders emitted while the last observed assistant output was drifting. */
  attempts: number
  exempt: boolean
  /** Last text emitted for this session (text-identical reminders are skipped). */
  lastText: string
}

export interface GateResult { emit: boolean; exempt: boolean }

export const DEFAULT_EXEMPT_AFTER = 3

export class ReminderExemption {
  private readonly states = new Map<string, ExemptionState>()

  /**
   * Decide whether this step emits a reminder and report whether the session is exempted.
   * @param sessionId session key ('' skips bookkeeping).
   * @param drifted whether the latest assistant output is still off target.
   * @param base the mode's reminder decision (text, stamp, strength).
   * @param limit consecutive ineffective reminders before exempting; <=0 disables the exemption.
   */
  decide(sessionId: string, drifted: boolean, base: Decision, limit: number): GateResult {
    if (sessionId === '') return { emit: base.text !== '', exempt: false }
    let state = this.states.get(sessionId)
    if (state === undefined) { state = { attempts: 0, exempt: false, lastText: '' }; this.states.set(sessionId, state) }
    if (limit > 0) {
      if (state.exempt) {
        if (drifted) return { emit: false, exempt: true }
        state.exempt = false
        state.attempts = 0
      }
      if (!drifted) state.attempts = 0
      else if (state.attempts >= limit) { state.exempt = true; return { emit: false, exempt: true } }
    } else {
      state.exempt = false
    }
    // In adaptive drift the strongest reminder is repeated every step so the
    // attempt counter can reach the exemption; otherwise text-identical
    // reminders are skipped (per-turn/per-step/every-n schedules keep their stamps).
    const repeatWhileDrifting = limit > 0 && drifted && base.strength === 'strong+correction'
    const emit = base.text !== '' && (repeatWhileDrifting || base.text !== state.lastText)
    if (!emit) return { emit: false, exempt: state.exempt }
    state.lastText = base.text
    if (drifted && limit > 0) state.attempts += 1
    return { emit: true, exempt: false }
  }

  /** Test/diagnostic view. */
  stateOf(sessionId: string): ExemptionState | undefined { return this.states.get(sessionId) }
}

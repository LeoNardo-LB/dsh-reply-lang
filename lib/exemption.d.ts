/**
 * Consecutive-failure exemption: once the strongest reminder has been sent and
 * the model still drifts for N consecutive assistant outputs, stop injecting
 * reminders for that session. Drifting is judged by the two language shares in
 * SessionView.lastAssistant; returning to the target language clears strikes
 * and the exemption, so a later drift starts fresh. In-memory, per Host process.
 */
import type { Strength } from './types.ts';
export interface ExemptionState {
    strikes: number;
    exempt: boolean;
    lastStrength: Strength;
}
export declare const DEFAULT_EXEMPT_AFTER = 3;
export declare class ReminderExemption {
    private readonly states;
    /**
     * Resolve the strength actually emitted for this assembly.
     * @param sessionId session key ('' skips bookkeeping).
     * @param drifted whether the latest assistant output is still off target.
     * @param base the strength the mode would use without exemption.
     * @param limit consecutive ineffective max reminders before exempting; <=0 disables.
     */
    decide(sessionId: string, drifted: boolean, base: Strength, limit: number): Strength;
    /** Test/diagnostic view. */
    stateOf(sessionId: string): ExemptionState | undefined;
}

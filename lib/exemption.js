export const DEFAULT_EXEMPT_AFTER = 3;
export class ReminderExemption {
    states = new Map();
    /**
     * Decide whether this step emits a reminder and report whether the session is exempted.
     * @param sessionId session key ('' skips bookkeeping).
     * @param drifted whether the latest assistant output is still off target.
     * @param base the mode's reminder decision (text, stamp, strength).
     * @param limit consecutive ineffective reminders before exempting; <=0 disables the exemption.
     */
    decide(sessionId, drifted, base, limit) {
        if (sessionId === '')
            return { emit: base.text !== '', exempt: false };
        let state = this.states.get(sessionId);
        if (state === undefined) {
            state = { attempts: 0, exempt: false, lastText: '' };
            this.states.set(sessionId, state);
        }
        if (limit > 0) {
            if (state.exempt) {
                if (drifted)
                    return { emit: false, exempt: true };
                state.exempt = false;
                state.attempts = 0;
            }
            if (!drifted)
                state.attempts = 0;
            else if (state.attempts >= limit) {
                state.exempt = true;
                return { emit: false, exempt: true };
            }
        }
        else {
            state.exempt = false;
        }
        // In adaptive drift the strongest reminder is repeated every step so the
        // attempt counter can reach the exemption; otherwise text-identical
        // reminders are skipped (per-turn/per-step/every-n schedules keep their stamps).
        const repeatWhileDrifting = limit > 0 && drifted && base.strength === 'strong+correction';
        const emit = base.text !== '' && (repeatWhileDrifting || base.text !== state.lastText);
        if (!emit)
            return { emit: false, exempt: state.exempt };
        state.lastText = base.text;
        if (drifted && limit > 0)
            state.attempts += 1;
        return { emit: true, exempt: false };
    }
    /** Test/diagnostic view. */
    stateOf(sessionId) { return this.states.get(sessionId); }
}
//# sourceMappingURL=exemption.js.map
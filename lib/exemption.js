export const DEFAULT_EXEMPT_AFTER = 3;
export class ReminderExemption {
    states = new Map();
    /**
     * Resolve the strength actually emitted for this assembly.
     * @param sessionId session key ('' skips bookkeeping).
     * @param drifted whether the latest assistant output is still off target.
     * @param base the strength the mode would use without exemption.
     * @param limit consecutive ineffective max reminders before exempting; <=0 disables.
     */
    decide(sessionId, drifted, base, limit) {
        if (sessionId === '')
            return base;
        if (!(limit > 0)) {
            this.states.delete(sessionId);
            return base;
        }
        const state = this.states.get(sessionId) ?? { strikes: 0, exempt: false, lastStrength: 'none' };
        if (state.exempt) {
            if (!drifted) {
                state.exempt = false;
                state.strikes = 0;
            }
            else {
                state.lastStrength = 'none';
                this.states.set(sessionId, state);
                return 'none';
            }
        }
        else if (drifted) {
            if (state.lastStrength === 'strong' || state.lastStrength === 'strong+correction') {
                state.strikes += 1;
                if (state.strikes >= limit)
                    state.exempt = true;
            }
        }
        else {
            state.strikes = 0;
        }
        const out = state.exempt ? 'none' : base;
        state.lastStrength = out;
        this.states.set(sessionId, state);
        return out;
    }
    /** Test/diagnostic view. */
    stateOf(sessionId) { return this.states.get(sessionId); }
}
//# sourceMappingURL=exemption.js.map
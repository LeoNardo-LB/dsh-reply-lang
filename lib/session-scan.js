/**
 * Derive everything the injector needs from the public Session API
 * (`seq` + `eventAt`), scanning backwards with bounded windows. Pure with
 * respect to the session: no writes, no caching, no side effects.
 */
import { scriptStats } from "./lang.js";
/**
 * DSH logs several `user/message` kinds per step (runtime-context, time-context,
 * * agent-instructions, …); only `kind === 'user'` is something the human typed,
 * including a steer message sent mid-loop.
 */
export function isUserTurnBoundary(event) {
    if (event === null)
        return false;
    if (event.type === 'turn/start')
        return true;
    return event.type === 'user/message' && event.data?.source?.kind === 'user';
}
/** How far back to look for the turn boundary; covers very long tool loops. */
export const TURN_SCAN_LIMIT = 2000;
/** How many events to look back for a reasoning block. */
export const REASONING_SCAN_LIMIT = 120;
const EMPTY_VIEW = {
    seq: 0,
    turnBoundarySeq: null,
    stepInTurn: 0,
    lastReasoningBeforeTurn: null,
    lastReasoningAny: null,
};
/** Narrow an unknown value to the two members we rely on, or null. */
export function toSessionLike(session) {
    if (session === null || typeof session !== 'object')
        return null;
    const candidate = session;
    if (typeof candidate.eventAt !== 'function')
        return null;
    if (typeof candidate.seq !== 'number' || !Number.isFinite(candidate.seq))
        return null;
    // Bind: the real Session declares eventAt as a prototype method that reads
    // `this`; calling it detached throws and would make every event unreadable.
    const eventAt = candidate.eventAt.bind(candidate);
    return { seq: candidate.seq, eventAt };
}
function eventAt(session, seq) {
    try {
        return session.eventAt(seq) ?? null;
    }
    catch {
        return null;
    }
}
/** Concatenate the reasoning blocks of one assistant/message event. */
export function reasoningText(event) {
    const content = event?.data?.message?.content;
    if (!Array.isArray(content))
        return '';
    const parts = [];
    for (const block of content) {
        if (block === null || typeof block !== 'object')
            continue;
        const typed = block;
        if (typed.type === 'reasoning' && typeof typed.text === 'string')
            parts.push(typed.text);
    }
    return parts.join('\n');
}
function lastReasoning(session, from, lang, limit) {
    const floor = Math.max(0, from - limit);
    for (let seq = from - 1; seq >= floor; seq -= 1) {
        const event = eventAt(session, seq);
        if (event?.type !== 'assistant/message')
            continue;
        const text = reasoningText(event);
        if (text.trim() === '')
            continue;
        return { ...scriptStats(text, lang), seq };
    }
    return null;
}
/**
 * Build the SessionView for the step about to run. The current step's own
 * assistant/message is not written yet, so every count is "before now".
 */
export function scanSession(session, lang) {
    const s = toSessionLike(session);
    if (s === null)
        return EMPTY_VIEW;
    const seq = s.seq;
    let boundary = null;
    const turnFloor = Math.max(0, seq - TURN_SCAN_LIMIT);
    for (let i = seq - 1; i >= turnFloor; i -= 1) {
        if (isUserTurnBoundary(eventAt(s, i))) {
            boundary = i;
            break;
        }
    }
    let steps = 0;
    if (boundary !== null) {
        for (let i = boundary + 1; i < seq; i += 1) {
            if (eventAt(s, i)?.type === 'assistant/message')
                steps += 1;
        }
    }
    const any = lastReasoning(s, seq, lang, REASONING_SCAN_LIMIT);
    const head = boundary ?? seq;
    const beforeTurn = any !== null && any.seq < head ? any : lastReasoning(s, head, lang, REASONING_SCAN_LIMIT);
    return {
        seq,
        turnBoundarySeq: boundary,
        stepInTurn: steps,
        lastReasoningBeforeTurn: beforeTurn === null ? null : { target: beforeTurn.target, other: beforeTurn.other, ratio: beforeTurn.ratio },
        lastReasoningAny: any,
    };
}
//# sourceMappingURL=session-scan.js.map
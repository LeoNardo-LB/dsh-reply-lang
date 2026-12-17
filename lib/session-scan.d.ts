import type { SessionView } from './types.ts';
export interface SessionLike {
    seq: number;
    eventAt(seq: number): unknown;
}
interface EventLike {
    type?: string;
    data?: {
        message?: {
            content?: unknown;
        };
        source?: {
            kind?: string;
        };
    };
}
/**
 * DSH logs several `user/message` kinds per step (runtime-context, time-context,
 * * agent-instructions, …); only `kind === 'user'` is something the human typed,
 * including a steer message sent mid-loop.
 */
export declare function isUserTurnBoundary(event: EventLike | null): boolean;
/** How far back to look for the turn boundary; covers very long tool loops. */
export declare const TURN_SCAN_LIMIT = 2000;
/** How many events to look back for a reasoning block. */
export declare const REASONING_SCAN_LIMIT = 120;
/** Narrow an unknown value to the two members we rely on, or null. */
export declare function toSessionLike(session: unknown): SessionLike | null;
/** Concatenate the reasoning blocks of one assistant/message event. */
export declare function reasoningText(event: EventLike | null): string;
/**
 * Build the SessionView for the step about to run. The current step's own
 * assistant/message is not written yet, so every count is "before now".
 */
export declare function scanSession(session: unknown, lang: string): SessionView;
export {};

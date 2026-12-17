/**
 * Shared vocabulary of dsh-reply-lang. Everything here is plain JSON so the
 * Host half, the client half and the tests speak one language.
 */
export declare const MODES: readonly ["adaptive", "session-once", "per-turn", "per-step", "every-n"];
export type Mode = (typeof MODES)[number];
export declare const MODE_LABELS: Record<Mode, string>;
export declare const MODE_HINTS: Record<Mode, string>;
export type Strength = 'none' | 'short' | 'strong' | 'strong+correction';
export interface ResolvedConfig {
    enabled: boolean;
    mode: Mode;
    everyN: number;
    thinkingLang: string;
    replyLang: string;
    driftThreshold: number;
    /** Consecutive ineffective strongest reminders before this session is exempted (0 = off). */
    exemptAfter: number;
    systemText: string;
    shortText: string;
    strongText: string;
    correctionText: string;
}
export interface ScriptStats {
    /** Characters in the target script(s). */
    target: number;
    /** Alphabetic characters outside the target script(s). */
    other: number;
    /** target / (target + other); null when the text has no letters. */
    ratio: number | null;
}
/** The most recent assistant/message, split by what the model thought and what it said. */
export interface LastAssistantStats {
    seq: number;
    /** Reasoning blocks, measured against the thinking language. */
    reasoning: ScriptStats | null;
    /** Visible text blocks, measured against the reply language. */
    reply: ScriptStats | null;
}
export interface SessionView {
    /** Next event sequence number of the session (events live in [0, seq-1]). */
    seq: number;
    /** seq of the most recent user/message (or turn/start); null when absent. */
    turnBoundarySeq: number | null;
    /** Completed model steps inside the current turn, before this step. */
    stepInTurn: number;
    /** The most recent assistant/message's reasoning and reply script stats. */
    lastAssistant: LastAssistantStats | null;
    /** Script stats and seq of the most recent reasoning block anywhere in the session. */
    lastReasoningAny: (ScriptStats & {
        seq: number;
    }) | null;
}
export interface Decision {
    text: string;
    strength: Strength;
    stamp: string;
}
export interface StatsSample {
    ratio: number | null;
    target: number;
    other: number;
    at: number;
}
export interface SessionStats {
    id: string;
    /** Session title (may lag behind; empty until the host has one). */
    title?: string;
    mode: Mode;
    lastSeen: number;
    samples: StatsSample[];
    decisions: Array<{
        strength: Strength;
        at: number;
    }>;
}
export interface StatsSnapshot {
    systemLang: string;
    sessions: SessionStats[];
}

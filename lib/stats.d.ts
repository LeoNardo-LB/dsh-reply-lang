/**
 * Per-session reasoning-language samples and injection decisions, kept in
 * memory for the settings page. Derived cache only: the session log stays
 * the source of truth and a restart empties this.
 */
import type { Decision, Mode, StatsSnapshot, SessionView } from './types.ts';
export declare class StatsCollector {
    private readonly sessions;
    private readonly lastSampleSeq;
    /** Record one assembly. Samples are de-duplicated by reasoning event seq. */
    record(sessionId: string, view: SessionView, decision: Decision, mode: Mode, now?: number, title?: string): void;
    private evict;
    snapshot(systemLang: string): StatsSnapshot;
}

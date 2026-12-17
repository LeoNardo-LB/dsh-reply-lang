/**
 * Per-session reasoning-language samples and injection decisions, kept in
 * memory for the settings page. Derived cache only: the session log stays
 * the source of truth and a restart empties this.
 */
import type { Decision, Mode, SessionStats, StatsSnapshot, SessionView } from './types.ts'

const SAMPLE_LIMIT = 20
const DECISION_LIMIT = 20
const SESSION_LIMIT = 8

export class StatsCollector {
  private readonly sessions = new Map<string, SessionStats>()
  private readonly lastSampleSeq = new Map<string, number>()

  /** Record one assembly. Samples are de-duplicated by reasoning event seq. */
  record(sessionId: string, view: SessionView, decision: Decision, mode: Mode, now: number = Date.now(), title: string = ''): void {
    if (sessionId === '') return
    let entry = this.sessions.get(sessionId)
    if (entry === undefined) {
      entry = { id: sessionId, mode, lastSeen: now, samples: [], decisions: [] }
      this.sessions.set(sessionId, entry)
    }
    entry.mode = mode
    entry.lastSeen = now
    if (title !== '') entry.title = title
    const latest = view.lastReasoningAny
    if (latest !== null && this.lastSampleSeq.get(sessionId) !== latest.seq) {
      this.lastSampleSeq.set(sessionId, latest.seq)
      entry.samples.push({ ratio: latest.ratio, target: latest.target, other: latest.other, at: now })
      if (entry.samples.length > SAMPLE_LIMIT) entry.samples.splice(0, entry.samples.length - SAMPLE_LIMIT)
    }
    entry.decisions.push({ strength: decision.strength, at: now })
    if (entry.decisions.length > DECISION_LIMIT) entry.decisions.splice(0, entry.decisions.length - DECISION_LIMIT)
    if (this.sessions.size > SESSION_LIMIT) this.evict()
  }

  private evict(): void {
    const oldest = [...this.sessions.values()]
      .sort((a, b) => a.lastSeen - b.lastSeen)
      .slice(0, this.sessions.size - SESSION_LIMIT)
    for (const entry of oldest) {
      this.sessions.delete(entry.id)
      this.lastSampleSeq.delete(entry.id)
    }
  }

  snapshot(systemLang: string): StatsSnapshot {
    const sessions = [...this.sessions.values()].sort((a, b) => b.lastSeen - a.lastSeen)
    return { systemLang, sessions }
  }
}

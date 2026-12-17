/**
 * Shared vocabulary of dsh-reply-lang. Everything here is plain JSON so the
 * Host half, the client half and the tests speak one language.
 */

export const MODES = ['adaptive', 'session-once', 'per-turn', 'per-step', 'every-n'] as const
export type Mode = (typeof MODES)[number]

export const MODE_LABELS: Record<Mode, string> = {
  adaptive: '自适应（推荐）',
  'session-once': '会话仅一次',
  'per-turn': '每个用户回合',
  'per-step': '每次工具调用后',
  'every-n': '固定间隔（每 N 步）'
}

export const MODE_HINTS: Record<Mode, string> = {
  adaptive: '每一步之前检查上一步模型的思考与回复：其他语言占比不超过阈值时只放一句短提醒；超过则立刻放强文案并附纠正。',
  'session-once': '整个会话只在第一步注入一次强文案。开销最小，但对长会话漂移没有纠正力。',
  'per-turn': '每个用户回合开头注入一次强文案（含工具循环中用户插话）。工具循环内不重复。',
  'per-step': '每次工具调用后都注入一次强文案。约束最强，但提醒会明显多于思考、历史增长最快。',
  'every-n': '在回合内每 N 个模型步注入一次强文案。N 在下方设置。'
}

export type Strength = 'none' | 'short' | 'strong' | 'strong+correction'

export interface ResolvedConfig {
  enabled: boolean
  mode: Mode
  everyN: number
  thinkingLang: string
  replyLang: string
  driftThreshold: number
  /** Consecutive ineffective strongest reminders before this session is exempted (0 = off). */
  exemptAfter: number
  systemText: string
  shortText: string
  strongText: string
  correctionText: string
}

export interface ScriptStats {
  /** Characters in the target script(s). */
  target: number
  /** Alphabetic characters outside the target script(s). */
  other: number
  /** target / (target + other); null when the text has no letters. */
  ratio: number | null
}

/** The most recent assistant/message, split by what the model thought and what it said. */
export interface LastAssistantStats {
  seq: number
  /** Reasoning blocks, measured against the thinking language. */
  reasoning: ScriptStats | null
  /** Visible text blocks, measured against the reply language. */
  reply: ScriptStats | null
}

export interface SessionView {
  /** Next event sequence number of the session (events live in [0, seq-1]). */
  seq: number
  /** seq of the most recent user/message (or turn/start); null when absent. */
  turnBoundarySeq: number | null
  /** Completed model steps inside the current turn, before this step. */
  stepInTurn: number
  /** The most recent assistant/message's reasoning and reply script stats. */
  lastAssistant: LastAssistantStats | null
  /** Script stats and seq of the most recent reasoning block anywhere in the session. */
  lastReasoningAny: (ScriptStats & { seq: number }) | null
}

export interface Decision {
  text: string
  strength: Strength
  stamp: string
}

export interface StatsSample { ratio: number | null; target: number; other: number; at: number }
export interface SessionStats {
  id: string
  /** Session title (may lag behind; empty until the host has one). */
  title?: string
  mode: Mode
  lastSeen: number
  samples: StatsSample[]
  decisions: Array<{ strength: Strength; at: number }>
}
export interface StatsSnapshot {
  systemLang: string
  sessions: SessionStats[]
}

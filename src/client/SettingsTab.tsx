/**
 * dsh-reply-lang settings tab: every control writes straight into the Host
 * configuration form (hot-reloaded); the textareas keep a local draft and
   save on demand; the bottom block polls the read-only stats route.
 */
import { Component, useEffect, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { U } from './primitives.ts'
import { injectStyles } from './styles.ts'
import { LANGS } from '../lang.ts'
import { DEFAULT_TEXTS } from '../templates.ts'
import { MODES, MODE_HINTS, MODE_LABELS } from '../types.ts'
import type { Mode, SessionStats, StatsSnapshot } from '../types.ts'

injectStyles()

export interface SettingsScope {
  subscribe(listener: () => void): () => void
  getSnapshot(): { value?: Record<string, unknown>; writable?: boolean }
  set(field: string, value: unknown): Promise<unknown>
}

export interface SettingsTabProps { scope: SettingsScope }

/** Local-only draft for fields that should not write on every keystroke. */
interface Draft {
  everyN: string
  driftThreshold: string
  systemText: string
  shortText: string
  strongText: string
  correctionText: string
}

const STATS_URL = '/plugins/dsh-reply-lang/stats'
const POLL_MS = 5000

function str(value: unknown, fallback: string): string { return typeof value === 'string' && value !== '' ? value : fallback }

function readDraft(value: Record<string, unknown>): Draft {
  return {
    everyN: String(typeof value.everyN === 'number' ? value.everyN : 5),
    driftThreshold: String(typeof value.driftThreshold === 'number' ? value.driftThreshold : 0.3),
    systemText: str(value.systemText, DEFAULT_TEXTS.systemText),
    shortText: str(value.shortText, DEFAULT_TEXTS.shortText),
    strongText: str(value.strongText, DEFAULT_TEXTS.strongText),
    correctionText: str(value.correctionText, DEFAULT_TEXTS.correctionText),
  }
}

function isMode(value: unknown): value is Mode { return (MODES as readonly unknown[]).includes(value) }

function LangSelect(props: { value: string; disabled: boolean; systemNative: string; onCommit: (code: string) => void }): React.ReactNode {
  return (
    <select className="rl-select" value={props.value} disabled={props.disabled} onChange={(event) => { void props.onCommit(event.target.value) }}>
      <option value="auto">自动（系统：{props.systemNative}）</option>
      {LANGS.map((lang) => <option key={lang.code} value={lang.code}>{lang.label} · {lang.native}</option>)}
      {!isKnown(props.value) && <option value={props.value}>{props.value}</option>}
    </select>
  )
}

function isKnown(code: string): boolean { return code === 'auto' || LANGS.some((lang) => lang.code === code) }

function Textarea(props: { label: string; value: string; disabled: boolean; onChange: (text: string) => void }): React.ReactNode {
  return (
    <label className="rl-textarea-label">
      {props.label}
      <textarea className="rl-textarea" value={props.value} disabled={props.disabled} spellCheck={false} onChange={(event) => { props.onChange(event.target.value) }} />
    </label>
  )
}

function percent(ratio: number | null): string { return ratio === null ? '—' : Math.round(ratio * 100) + '%' }

interface BoundaryProps { children: ReactNode }
interface BoundaryState { error: Error | null }

/** Render-time failures surface as text instead of blanking the whole slot entry. */
export class SettingsErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  override state: BoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error }
  }

  override render(): ReactNode {
    if (this.state.error !== null) {
      return (
        <div className="rl-root" data-rl="error">
          <div className="rl-error-row">面板渲染出错：{String(this.state.error.message)}</div>
          <U.Button variant="outline" size="sm" onClick={() => { this.setState({ error: null }) }}>重试</U.Button>
        </div>
      )
    }
    return this.props.children
  }
}

function SessionRow(props: { entry: SessionStats }): React.ReactNode {
  const { entry } = props
  const samples = entry.samples.slice(-12)
  const last = entry.samples.at(-1)?.ratio ?? null
  const lastDecision = entry.decisions.at(-1)?.strength ?? null
  return (
    <div className="rl-session" data-rl="session">
      <div>
        <div className="rl-session-id">{entry.id.slice(0, 8)}</div>
        <div className="rl-hint">{MODE_LABELS[entry.mode]}</div>
      </div>
      <div className="rl-bars" aria-label="最近 reasoning 的目标语言占比">
        {samples.map((sample, index) => (
          <span
            key={String(sample.at) + ':' + String(index)}
            className={'rl-bar' + (sample.ratio === null ? ' rl-bar-none' : sample.ratio < 0.5 ? ' rl-bar-low' : '')}
            style={{ height: sample.ratio === null ? undefined : Math.max(6, Math.round(sample.ratio * 28)) + 'px' }}
            title={percent(sample.ratio) + '（' + String(sample.target) + ' / ' + String(sample.target + sample.other) + '）'}
          />
        ))}
      </div>
      <div className="rl-ratio" title="最近一次占比 / 最近一次注入强度">{percent(last)} · {lastDecision ?? '—'}</div>
    </div>
  )
}

export function SettingsTab(props: SettingsTabProps): React.ReactNode {
  const { scope } = props
  // Wrap the subscription: `scope.subscribe` is a prototype method and must not
  // be handed to React as a bare reference (it would lose `this` and throw).
  const snapshot = useSyncExternalStore((listener) => scope.subscribe(listener), () => scope.getSnapshot())
  const value = snapshot.value ?? {}
  const writable = snapshot.writable !== false
  const enabled = value.enabled !== false
  const mode = isMode(value.mode) ? value.mode : 'adaptive'
  const thinkingLang = str(value.thinkingLang, 'auto')
  const replyLang = str(value.replyLang, 'auto')

  const [draft, setDraft] = useState<Draft>(() => readDraft(value))
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const serverDraft = readDraft(value)
  const dirty = (Object.keys(serverDraft) as Array<keyof Draft>).some((key) => draft[key] !== serverDraft[key])
  useEffect(() => {
    if (!dirty) setDraft(serverDraft)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, dirty])

  const [stats, setStats] = useState<StatsSnapshot | null>(null)
  useEffect(() => {
    let alive = true
    const tick = async (): Promise<void> => {
      try {
        const response = await fetch(STATS_URL)
        if (response.ok) { const json = (await response.json()) as StatsSnapshot; if (alive) setStats(json) }
      } catch { /* transient; the next tick retries */ }
    }
    void tick()
    const timer = setInterval(() => { void tick() }, POLL_MS)
    return () => { alive = false; clearInterval(timer) }
  }, [])

  const systemNative = LANGS.find((lang) => lang.code === stats?.systemLang)?.native ?? stats?.systemLang ?? '（检测中…）'
  const langName = (code: string): string => code === 'auto' ? systemNative : (LANGS.find((lang) => lang.code === code)?.native ?? code)

  const save = async (): Promise<void> => {
    setSaving(true)
    try {
      const everyN = Math.min(500, Math.max(1, Math.round(Number(draft.everyN))))
      const threshold = Math.min(1, Math.max(0, Number(draft.driftThreshold)))
      if (Number.isFinite(everyN) && String(everyN) !== serverDraft.everyN) await scope.set('everyN', everyN)
      if (Number.isFinite(threshold) && String(threshold) !== serverDraft.driftThreshold) await scope.set('driftThreshold', threshold)
      for (const key of ['systemText', 'shortText', 'strongText', 'correctionText'] as const) {
        if (draft[key].trim() !== '' && draft[key] !== serverDraft[key]) await scope.set(key, draft[key])
      }
      setSavedAt(Date.now())
    } finally {
      setSaving(false)
    }
  }

  if (U.Button === undefined) {
    return <div className="rl-root"><div className="rl-error-row">宿主未供应 UI 组件模块（@deepseek-ai/dsh-client-ui-primitives），无法渲染设置面板。</div></div>
  }

  return (
    <div className="rl-root" data-rl="root">
      <div className="rl-header">
        <U.StateDot state={enabled ? 'ongoing' : 'done'} />
        <span className="rl-title">思考与回复语言</span>
        <span className="rl-hint">思考：{langName(thinkingLang)} · 回复：{langName(replyLang)}</span>
        <U.Button
          data-rl="toggle"
          variant={enabled ? 'primary' : 'outline'}
          size="sm"
          icon={enabled ? <U.IconCheckOutline14 size={14} /> : undefined}
          disabled={!writable}
          onClick={() => { void scope.set('enabled', !enabled) }}
        >
          {enabled ? '已启用' : '已停用'}
        </U.Button>
      </div>

      <section className="rl-block">
        <div className="rl-section-title">注入时机</div>
        <div className="rl-row">
          <label className="rl-field">模式
            <select className="rl-select" data-rl="mode" value={mode} disabled={!writable} onChange={(event) => { if (isMode(event.target.value)) void scope.set('mode', event.target.value) }}>
              {MODES.map((candidate) => <option key={candidate} value={candidate}>{MODE_LABELS[candidate]}</option>)}
            </select>
          </label>
          {mode === 'every-n' && (
            <label className="rl-field">每 N 步
              <input className="rl-input" data-rl="every-n" inputMode="numeric" value={draft.everyN} disabled={!writable} onChange={(event) => { setDraft({ ...draft, everyN: event.target.value }) }} />
            </label>
          )}
        </div>
        <p className="rl-hint">{MODE_HINTS[mode]}</p>
      </section>

      <section className="rl-block">
        <div className="rl-section-title">语言</div>
        <div className="rl-row">
          <label className="rl-field">思考语言（reasoning）
            <LangSelect value={thinkingLang} disabled={!writable} systemNative={systemNative} onCommit={(code) => scope.set('thinkingLang', code)} />
          </label>
          <label className="rl-field">回复语言
            <LangSelect value={replyLang} disabled={!writable} systemNative={systemNative} onCommit={(code) => scope.set('replyLang', code)} />
          </label>
          {mode === 'adaptive' && (
            <label className="rl-field">漂移阈值（随文案一起保存）
              <input className="rl-input" data-rl="threshold" inputMode="decimal" value={draft.driftThreshold} disabled={!writable} onChange={(event) => { setDraft({ ...draft, driftThreshold: event.target.value }) }} />
            </label>
          )}
        </div>
        <p className="rl-hint">「自动」读取系统语言：环境变量 LC_ALL / LC_MESSAGES / LANG → Linux 的 /etc/locale.conf → ICU 区域设置（Windows 与 macOS 走这条）。</p>
      </section>

      <section className="rl-block">
        <div className="rl-section-title">文案<span className="rl-hint-inline">支持 {'{{thinking}}'} / {'{{reply}}'} 占位符，保存后立即生效</span></div>
        <Textarea label="系统提示句（系统提示首尾各一句）" value={draft.systemText} disabled={!writable} onChange={(text) => { setDraft({ ...draft, systemText: text }) }} />
        <Textarea label="短提醒（自适应模式 · 未漂移时）" value={draft.shortText} disabled={!writable} onChange={(text) => { setDraft({ ...draft, shortText: text }) }} />
        <Textarea label="强提醒（其他模式 · 或自适应发现漂移时）" value={draft.strongText} disabled={!writable} onChange={(text) => { setDraft({ ...draft, strongText: text }) }} />
        <Textarea label="纠正提醒（自适应发现漂移时附在强提醒后）" value={draft.correctionText} disabled={!writable} onChange={(text) => { setDraft({ ...draft, correctionText: text }) }} />
        <div className="rl-actions">
          <U.Button data-rl="reset" variant="outline" size="sm" disabled={!writable} onClick={() => { setDraft(readDraft({})) }}>恢复默认文案</U.Button>
          <U.Button data-rl="save" variant="primary" size="sm" disabled={!writable || !dirty || saving} onClick={() => { void save() }}>
            {saving ? '保存中…' : dirty ? '保存' : '已同步'}
          </U.Button>
          {savedAt !== null && !dirty && <span className="rl-ok">已保存 ✓</span>}
        </div>
      </section>

      <section className="rl-block">
        <div className="rl-section-title">效果 · 最近会话的 reasoning 目标语言占比</div>
        {stats === null
          ? <div className="rl-loading-row">加载中…</div>
          : stats.sessions.length === 0
            ? <div className="rl-hint">还没有数据。启用后跑几个回合，这里会显示每块 reasoning 里目标语言字符的占比。</div>
            : stats.sessions.map((entry) => <SessionRow key={entry.id} entry={entry} />)}
        <div className="rl-legend"><span>柱高 = 目标语言字符占比</span><span>右侧 = 最近一次占比 · 最近一次注入强度</span></div>
      </section>
    </div>
  )
}

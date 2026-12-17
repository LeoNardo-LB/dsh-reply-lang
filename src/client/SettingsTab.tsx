/**
 * dsh-reply-lang settings tab. Laid out like DSH's own Settings page: a page
 * title, one rounded card per group, and a divider-per-row list whose left
 * side is a 14px title with a 12px description and whose right side is the
 * control (host Switch / Input primitives where available). Every control
 * writes straight into the Host configuration form; the four copy fields keep
 * a local draft and save on demand; the last group polls the stats route.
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
  exemptAfter: string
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
    driftThreshold: String(typeof value.driftThreshold === 'number' ? value.driftThreshold : 0.4),
    exemptAfter: String(typeof value.exemptAfter === 'number' ? value.exemptAfter : 3),
    systemText: str(value.systemText, DEFAULT_TEXTS.systemText),
    shortText: str(value.shortText, DEFAULT_TEXTS.shortText),
    strongText: str(value.strongText, DEFAULT_TEXTS.strongText),
    correctionText: str(value.correctionText, DEFAULT_TEXTS.correctionText),
  }
}

function isMode(value: unknown): value is Mode { return (MODES as readonly unknown[]).includes(value) }
function isKnown(code: string): boolean { return code === 'auto' || LANGS.some((lang) => lang.code === code) }

/** DSH's own dropdown grammar: a selector button anchored to the host Menu. */
function SelectControl(props: { value: string; items: Array<{ id: string; label: string }>; disabled: boolean; label: string; dataAttr?: string; onCommit: (id: string) => void }): ReactNode {
  const [open, setOpen] = useState(false)
  const current = props.items.find((item) => item.id === props.value)?.label ?? props.value
  if (U.Menu === undefined) {
    return (
      <select className="rl-select" data-rl={props.dataAttr} value={props.value} disabled={props.disabled} onChange={(event) => { void props.onCommit(event.target.value) }}>
        {props.items.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
    )
  }
  return (
    <U.Menu
      open={open}
      onClose={() => { setOpen(false) }}
      align="end"
      portal
      selectedId={props.value}
      items={props.items}
      onSelect={(id) => { setOpen(false); void props.onCommit(id) }}
      anchor={(
        <button
          type="button"
          className="rl-select"
          data-rl={props.dataAttr}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={props.label}
          disabled={props.disabled}
          onClick={() => { setOpen(!open) }}
        >
          <span className="rl-select-value">{current}</span>
          {U.IconChevronDownOutline14 !== undefined && <U.IconChevronDownOutline14 size={14} className="rl-select-chevron" />}
        </button>
      )}
    />
  )
}

function LangSelect(props: { value: string; disabled: boolean; systemNative: string; onCommit: (code: string) => void }): ReactNode {
  const items: Array<{ id: string; label: string }> = [
    { id: 'auto', label: '自动（系统：' + props.systemNative + '）' },
    ...LANGS.map((lang) => ({ id: lang.code, label: lang.label + ' · ' + lang.native })),
  ]
  if (!isKnown(props.value)) items.push({ id: props.value, label: props.value })
  return <SelectControl label="语言" value={props.value} disabled={props.disabled} items={items} onCommit={props.onCommit} />
}

/** One settings row: title + description on the left, control on the right. */
function Row(props: { title: string; desc?: ReactNode; block?: boolean; children?: ReactNode }): ReactNode {
  return (
    <div className={props.block === true ? 'rl-row rl-row-block' : 'rl-row'}>
      <div className="rl-row-text">
        <span className="rl-row-title">{props.title}</span>
        {props.desc !== undefined && <span className="rl-row-desc">{props.desc}</span>}
      </div>
      {props.children}
    </div>
  )
}

function percent(ratio: number | null): string { return ratio === null ? '—' : Math.round(ratio * 100) + '%' }

const STRENGTH_LABELS: Record<string, string> = { none: '已豁免', short: '短提醒', strong: '强提醒', 'strong+correction': '强提醒 + 纠正' }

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

function SessionRow(props: { entry: SessionStats }): ReactNode {
  const { entry } = props
  const samples = entry.samples.slice(-12)
  const last = entry.samples.at(-1)?.ratio ?? null
  const lastDecision = entry.decisions.at(-1)?.strength ?? null
  return (
    <Row
      title={entry.title !== undefined && entry.title !== '' ? entry.title : entry.id.replace(/^session-/, '').slice(0, 8)}
      desc={MODE_LABELS[entry.mode] + ' · ' + (lastDecision === null ? '—' : (STRENGTH_LABELS[lastDecision] ?? lastDecision))}
    >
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
      <span className="rl-stat-value" title="最近一次占比">{percent(last)}</span>
    </Row>
  )
}

export function SettingsTab(props: SettingsTabProps): ReactNode {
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
      const exemptAfter = Math.min(50, Math.max(0, Math.round(Number(draft.exemptAfter))))
      if (Number.isFinite(everyN) && String(everyN) !== serverDraft.everyN) await scope.set('everyN', everyN)
      if (Number.isFinite(threshold) && String(threshold) !== serverDraft.driftThreshold) await scope.set('driftThreshold', threshold)
      if (Number.isFinite(exemptAfter) && String(exemptAfter) !== serverDraft.exemptAfter) await scope.set('exemptAfter', exemptAfter)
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
      <header className="rl-head">
        <h1 className="rl-title">思考与回复语言</h1>
        <p className="rl-subtitle">控制模型用哪种语言思考与回复，以及语言提醒的注入时机与文案。</p>
      </header>

      <div className="rl-group">
        <div className="rl-card">
          <Row
            title="启用语言提醒"
            desc={enabled ? '思考 ' + langName(thinkingLang) + ' · 回复 ' + langName(replyLang) : '已停用，不会向模型注入任何内容。'}
          >
            {U.Switch !== undefined
              ? <U.Switch checked={enabled} onChange={(next) => { void scope.set('enabled', next) }} label="启用语言提醒" disabled={!writable} />
              : <U.Button data-rl="toggle" variant={enabled ? 'primary' : 'outline'} size="sm" disabled={!writable} onClick={() => { void scope.set('enabled', !enabled) }}>{enabled ? '已启用' : '已停用'}</U.Button>}
          </Row>
        </div>
      </div>

      <section className="rl-group">
        <h2 className="rl-group-title">语言</h2>
        <div className="rl-card">
          <Row title="思考语言" desc="模型内部推理（reasoning）使用的语言；默认跟随系统。">
            <div className="rl-control">
              <LangSelect value={thinkingLang} disabled={!writable} systemNative={systemNative} onCommit={(code) => scope.set('thinkingLang', code)} />
            </div>
          </Row>
          <Row title="回复语言" desc="最终回复给用户时使用的语言。">
            <div className="rl-control">
              <LangSelect value={replyLang} disabled={!writable} systemNative={systemNative} onCommit={(code) => scope.set('replyLang', code)} />
            </div>
          </Row>
          {mode === 'adaptive' && (
            <Row title="漂移阈值" desc="自适应模式：上一步模型的思考或回复中，其他语言占比高于此值（0–1）即视为偏离，立刻改用强提醒并附纠正。">
              <div className="rl-control">
                <span className="rl-number">
                  <U.Input data-rl="threshold" inputMode="decimal" value={draft.driftThreshold} disabled={!writable} onChange={(event) => { setDraft({ ...draft, driftThreshold: event.target.value }) }} />
                </span>
              </div>
            </Row>
          )}
        </div>
      </section>

      <section className="rl-group">
        <h2 className="rl-group-title">注入时机</h2>
        <div className="rl-card">
          <Row title="模式" desc={MODE_HINTS[mode]}>
            <div className="rl-control">
              <SelectControl
                label="注入时机"
                dataAttr="mode"
                value={mode}
                disabled={!writable}
                items={MODES.map((candidate) => ({ id: candidate, label: MODE_LABELS[candidate] }))}
                onCommit={(id) => { if (isMode(id)) void scope.set('mode', id) }}
              />
            </div>
          </Row>
          {mode === 'every-n' && (
            <Row title="每 N 步" desc="固定间隔模式：回合内每完成 N 个模型步注入一次强提醒。">
              <div className="rl-control">
                <span className="rl-number">
                  <U.Input data-rl="every-n" inputMode="numeric" value={draft.everyN} disabled={!writable} onChange={(event) => { setDraft({ ...draft, everyN: event.target.value }) }} />
                </span>
              </div>
            </Row>
          )}
          <Row title="失效豁免" desc="最强提醒发出后仍连续 N 次思考或回复偏离目标语言，就停止提醒（0 关闭）；语言回到目标后自动恢复。">
            <div className="rl-control">
              <span className="rl-number">
                <U.Input data-rl="exempt-after" inputMode="numeric" value={draft.exemptAfter} disabled={!writable} onChange={(event) => { setDraft({ ...draft, exemptAfter: event.target.value }) }} />
              </span>
            </div>
          </Row>
        </div>
      </section>

      <section className="rl-group">
        <h2 className="rl-group-title">文案</h2>
        <div className="rl-card">
          <Row block title="系统提示句" desc="写在系统提示开头和结尾各一句的固定句，会被提示缓存命中。支持 {{thinking}} / {{reply}} 占位符。">
            <textarea className="rl-textarea" data-rl="systemText" value={draft.systemText} disabled={!writable} spellCheck={false} onChange={(event) => { setDraft({ ...draft, systemText: event.target.value }) }} />
          </Row>
          <Row block title="短提醒" desc="自适应模式 · 上一步思考或回复没有偏离时，下一步使用的一句短提醒。">
            <textarea className="rl-textarea" data-rl="shortText" value={draft.shortText} disabled={!writable} spellCheck={false} onChange={(event) => { setDraft({ ...draft, shortText: event.target.value }) }} />
          </Row>
          <Row block title="强提醒" desc="其他模式 · 或自适应发现偏离时使用的提醒。">
            <textarea className="rl-textarea" data-rl="strongText" value={draft.strongText} disabled={!writable} spellCheck={false} onChange={(event) => { setDraft({ ...draft, strongText: event.target.value }) }} />
          </Row>
          <Row block title="纠正提醒" desc="自适应发现偏离时附在强提醒后，要求立刻改回目标语言。">
            <textarea className="rl-textarea" data-rl="correctionText" value={draft.correctionText} disabled={!writable} spellCheck={false} onChange={(event) => { setDraft({ ...draft, correctionText: event.target.value }) }} />
          </Row>
          <div className="rl-row">
            <div className="rl-row-text">
              <span className="rl-row-desc">修改文案后点击保存立即生效；占位符可用 {'{{thinking}}'} 与 {'{{reply}}'}。</span>
            </div>
            <div className="rl-control">
              <U.Button data-rl="reset" variant="outline" size="sm" disabled={!writable} onClick={() => { setDraft(readDraft({})) }}>恢复默认</U.Button>
              <U.Button data-rl="save" variant="primary" size="sm" disabled={!writable || !dirty || saving} onClick={() => { void save() }}>
                {saving ? '保存中…' : dirty ? '保存' : '已同步'}
              </U.Button>
              {savedAt !== null && !dirty && <span className="rl-ok">已保存</span>}
            </div>
          </div>
        </div>
      </section>

      <section className="rl-group">
        <h2 className="rl-group-title">效果 · 最近会话的 reasoning 目标语言占比</h2>
        <div className="rl-card">
          {stats === null
            ? <div className="rl-empty">加载中…</div>
            : stats.sessions.length === 0
              ? <div className="rl-empty">还没有数据。启用后跑几个回合，这里会显示每块 reasoning 里目标语言字符的占比。</div>
              : stats.sessions.map((entry) => <SessionRow key={entry.id} entry={entry} />)}
        </div>
        <p className="rl-subtitle">柱高 = 目标语言字符占比（绿色正常、橙色偏低）；右侧数值是最近一次的占比。</p>
      </section>
    </div>
  )
}

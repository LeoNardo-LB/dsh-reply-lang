import Schema from '@deepseek-ai/schemastery'
import { DEFAULT_TEXTS } from './templates.ts'
import { MODES } from './types.ts'
import type { Mode, ResolvedConfig } from './types.ts'

/**
 * Every field is `.volatile()`: the Host projects them onto the settings
 * surface and writes them in place (hot-reloaded, no remount).
 */
export const Config = Schema.object({
  enabled: Schema.boolean().default(true).volatile().description('启用语言提醒'),
  mode: Schema.string().default('adaptive').volatile().description('注入时机'),
  everyN: Schema.number().min(1).max(500).step(1).default(5).volatile().description('固定间隔：每 N 个模型步'),
  thinkingLang: Schema.string().default('auto').volatile().description('思考语言（auto 跟随系统）'),
  replyLang: Schema.string().default('auto').volatile().description('回复语言（auto 跟随系统）'),
  driftThreshold: Schema.number().min(0).max(1).step(0.05).default(0.4).volatile().description('漂移阈值：思考或回复中其他语言占比高于此值即视为偏离（0–1）'),
  exemptAfter: Schema.number().min(0).max(50).step(1).default(3).volatile().description('连续 N 次提醒仍无效果（语言仍偏离）就停止提醒（0 关闭）'),
  systemText: Schema.string().default(DEFAULT_TEXTS.systemText).volatile().description('系统提示句'),
  shortText: Schema.string().default(DEFAULT_TEXTS.shortText).volatile().description('短提醒'),
  strongText: Schema.string().default(DEFAULT_TEXTS.strongText).volatile().description('强提醒'),
  correctionText: Schema.string().default(DEFAULT_TEXTS.correctionText).volatile().description('纠正提醒'),
})

interface Ref { get(): unknown }

function isRef(value: unknown): value is Ref {
  return typeof value === 'object' && value !== null && 'get' in value && typeof (value as Ref).get === 'function'
}

/** Read a field whether the Host handed us a live Volatile ref or a plain value. */
function readField(raw: Record<string, unknown>, key: string): unknown {
  const value = raw[key]
  return isRef(value) ? value.get() : value
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() !== '' ? value : fallback
}

function asNumber(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

/**
 * Tolerant reader: accepts a root Volatile ref, per-field refs, a partial
 * object, or nothing, and always returns a complete config with sane bounds.
 */
export function normalizeConfig(config: unknown): ResolvedConfig {
  const source = isRef(config) ? config.get() : config
  const raw: Record<string, unknown> = source !== null && typeof source === 'object' ? (source as Record<string, unknown>) : {}
  const modeValue = readField(raw, 'mode')
  const mode: Mode = (MODES as readonly string[]).includes(modeValue as Mode) ? (modeValue as Mode) : 'adaptive'
  return {
    enabled: readField(raw, 'enabled') !== false,
    mode,
    everyN: Math.round(asNumber(readField(raw, 'everyN'), 5, 1, 500)),
    thinkingLang: asString(readField(raw, 'thinkingLang'), 'auto'),
    replyLang: asString(readField(raw, 'replyLang'), 'auto'),
    driftThreshold: asNumber(readField(raw, 'driftThreshold'), 0.4, 0, 1),
    exemptAfter: Math.round(asNumber(readField(raw, 'exemptAfter'), 3, 0, 50)),
    systemText: asString(readField(raw, 'systemText'), DEFAULT_TEXTS.systemText),
    shortText: asString(readField(raw, 'shortText'), DEFAULT_TEXTS.shortText),
    strongText: asString(readField(raw, 'strongText'), DEFAULT_TEXTS.strongText),
    correctionText: asString(readField(raw, 'correctionText'), DEFAULT_TEXTS.correctionText),
  }
}

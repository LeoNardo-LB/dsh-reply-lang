/**
 * Language vocabulary and script-share statistics. Pure data and pure
 * functions only — no Node built-ins — so the browser half can import it.
 */
import type { ScriptStats } from './types.ts'

export interface LangInfo { code: string; native: string; label: string }

/** Selectable languages. `native` is what the model reads in a reminder. */
export const LANGS: readonly LangInfo[] = [
  { code: 'zh', native: '简体中文', label: '简体中文' },
  { code: 'en', native: 'English', label: '英语' },
  { code: 'ja', native: '日本語', label: '日语' },
  { code: 'ko', native: '한국어', label: '韩语' },
  { code: 'de', native: 'Deutsch', label: '德语' },
  { code: 'fr', native: 'Français', label: '法语' },
  { code: 'es', native: 'Español', label: '西班牙语' },
  { code: 'pt', native: 'Português', label: '葡萄牙语' },
  { code: 'it', native: 'Italiano', label: '意大利语' },
  { code: 'ru', native: 'Русский', label: '俄语' },
  { code: 'ar', native: 'العربية', label: '阿拉伯语' },
  { code: 'th', native: 'ไทย', label: '泰语' },
  { code: 'vi', native: 'Tiếng Việt', label: '越南语' },
]

/** Scripts that count as "on target" per language; everything else is drift. */
const TARGET_SCRIPTS: Record<string, readonly string[]> = {
  zh: ['Han'],
  ja: ['Han', 'Hiragana', 'Katakana'],
  ko: ['Hangul'],
  ru: ['Cyrillic'],
  uk: ['Cyrillic'],
  bg: ['Cyrillic'],
  ar: ['Arabic'],
  th: ['Thai'],
}
const DEFAULT_SCRIPTS: readonly string[] = ['Latin']

export function targetScripts(code: string): readonly string[] {
  return TARGET_SCRIPTS[code] ?? DEFAULT_SCRIPTS
}

const LETTER = /\p{L}/u
const matcherCache = new Map<string, RegExp[]>()
function matchersFor(scripts: readonly string[]): RegExp[] {
  const key = scripts.join('+')
  const cached = matcherCache.get(key)
  if (cached !== undefined) return cached
  const built = scripts.map((script) => new RegExp(String.raw`\p{Script=${script}}`, 'u'))
  matcherCache.set(key, built)
  return built
}

/**
 * Measure how much of `text` is in the target script(s) of `lang`.
 *
 * Target letters are counted per character (one Han character is one unit);
 * non-target letters are counted per word (one run of letters is one unit),
 * so an identifier such as `toSessionLike` counts once instead of 13 times.
 * A Chinese paragraph that quotes code therefore still reads as on target.
 * Punctuation, digits, whitespace and symbols are ignored on both sides.
 */
export function scriptStats(text: string, lang: string): ScriptStats {
  const matchers = matchersFor(targetScripts(lang))
  let target = 0
  let other = 0
  let insideOtherWord = false
  for (const ch of text) {
    if (!LETTER.test(ch)) { insideOtherWord = false; continue }
    if (matchers.some((re) => re.test(ch))) {
      target += 1
      insideOtherWord = false
    } else {
      if (!insideOtherWord) other += 1
      insideOtherWord = true
    }
  }
  const total = target + other
  return { target, other, ratio: total === 0 ? null : target / total }
}

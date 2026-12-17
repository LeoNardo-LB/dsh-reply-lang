/**
 * System-language detection for the Host half (Windows / Linux / macOS).
 * Node-only: reads environment variables and Linux locale files. The browser
 * half must not import this module.
 */
import { readFileSync } from 'node:fs'
import { LANGS } from './lang.ts'
import type { LangInfo } from './lang.ts'

/** `zh_CN.UTF-8` / `zh-CN` / `zh` → `zh`; `C` / `POSIX` → null. */
export function parsePosixLocale(value: string): string | null {
  const match = /^([A-Za-z]{2,3})(?:[_-][A-Za-z]{2,4})?(?:[.@]|$)/.exec(value.trim())
  const code = match?.[1]?.toLowerCase()
  return code === undefined || code === 'c' ? null : code
}

/** `zh-Hans-CN` / `en_US` / `ja` → primary language subtag. */
export function parseBcp47(locale: string): string | null {
  const primary = locale.trim().split(/[-_]/)[0]?.toLowerCase() ?? ''
  return /^[A-Za-z]{2,3}$/.test(primary) ? primary : null
}

function readLangFromFile(path: string): string | null {
  try {
    const text = readFileSync(path, 'utf8')
    const match = /^\s*(?:LANG|LANGUAGE)\s*=\s*"?([^"\n]+)"?/m.exec(text)
    return match?.[1] === undefined ? null : parsePosixLocale(match[1])
  } catch {
    return null
  }
}

function safeIntlLocale(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale
  } catch {
    return null
  }
}

export interface DetectOptions {
  env?: Record<string, string | undefined>
  intlLocale?: string
  /** Set false in tests or non-Linux hosts to skip /etc locale files. */
  readFiles?: boolean
}

/**
 * Best-effort system language, all three desktop platforms:
 * 1. POSIX env (LC_ALL > LC_MESSAGES > LANG) — Linux and macOS shells.
 * 2. /etc/locale.conf and /etc/default/locale — Linux desktops whose GUI
 *    process inherits no LANG.
 * 3. ICU default locale via Intl — Windows (user region format) and macOS.
 * 4. `en`.
 */
export function detectSystemLanguage(options: DetectOptions = {}): string {
  const env = options.env ?? process.env
  for (const key of ['LC_ALL', 'LC_MESSAGES', 'LANG']) {
    const value = env[key]
    if (value === undefined || value === '') continue
    const code = parsePosixLocale(value)
    if (code !== null) return code
  }
  if (options.readFiles !== false && process.platform === 'linux') {
    for (const path of ['/etc/locale.conf', '/etc/default/locale']) {
      const code = readLangFromFile(path)
      if (code !== null) return code
    }
  }
  const fromIntl = parseBcp47(options.intlLocale ?? safeIntlLocale() ?? '')
  return fromIntl ?? 'en'
}

/** Resolve a configured language setting (`auto` follows the system). */
export function resolveLang(setting: string, options: DetectOptions = {}): LangInfo {
  const code = setting.trim().toLowerCase()
  const final = code === '' || code === 'auto' ? detectSystemLanguage(options) : code
  const known = LANGS.find((lang) => lang.code === final)
  return known ?? { code: final, native: final, label: final }
}

import { describe, expect, it } from 'vitest'
import { scriptStats } from '../src/lang.ts'
import { detectSystemLanguage, parseBcp47, parsePosixLocale, resolveLang } from '../src/locale.ts'

describe('scriptStats', () => {
  it('counts Han as target for zh and Latin as drift', () => {
    expect(scriptStats('我在读 README', 'zh')).toEqual({ target: 3, other: 1, ratio: 3 / 4 })
    expect(scriptStats('调用 toSessionLike 后 eventAt 正常', 'zh')).toEqual({ target: 5, other: 2, ratio: 5 / 7 })
  })
  it('reports ratio 0 when nothing is on target', () => {
    const stats = scriptStats('I am reading the docs', 'zh')
    expect(stats.target).toBe(0)
    expect(stats.other).toBe(5)
    expect(stats.ratio).toBe(0)
  })
  it('treats Kana as target for ja but as drift for zh', () => {
    expect(scriptStats('私は読む', 'ja').ratio).toBe(1)
    expect(scriptStats('私は読む', 'zh').ratio).toBe(0.5)
  })
  it('treats Latin as target for en and Han as drift', () => {
    expect(scriptStats('Reading 文档 now', 'en')).toEqual({ target: 10, other: 1, ratio: 10 / 11 })
  })
  it('ignores punctuation, digits and whitespace', () => {
    expect(scriptStats('123, .!? —', 'zh')).toEqual({ target: 0, other: 0, ratio: null })
  })
})

describe('locale parsers', () => {
  it('parses POSIX locale strings', () => {
    expect(parsePosixLocale('zh_CN.UTF-8')).toBe('zh')
    expect(parsePosixLocale('en_US.UTF-8')).toBe('en')
    expect(parsePosixLocale('ja_JP.eucJP')).toBe('ja')
    expect(parsePosixLocale('C')).toBeNull()
    expect(parsePosixLocale('POSIX')).toBeNull()
  })
  it('parses BCP 47 tags down to the primary subtag', () => {
    expect(parseBcp47('zh-Hans-CN')).toBe('zh')
    expect(parseBcp47('en_US')).toBe('en')
    expect(parseBcp47('pt-BR')).toBe('pt')
    expect(parseBcp47('')).toBeNull()
  })
})

describe('detectSystemLanguage', () => {
  it('prefers LC_ALL over LC_MESSAGES over LANG (Linux / macOS shells)', () => {
    expect(detectSystemLanguage({ env: { LC_ALL: 'zh_CN.UTF-8', LC_MESSAGES: 'ja_JP.UTF-8', LANG: 'en_US.UTF-8' }, readFiles: false })).toBe('zh')
    expect(detectSystemLanguage({ env: { LC_MESSAGES: 'ja_JP.UTF-8', LANG: 'en_US.UTF-8' }, readFiles: false })).toBe('ja')
    expect(detectSystemLanguage({ env: { LANG: 'en_US.UTF-8' }, readFiles: false })).toBe('en')
  })
  it('skips C/POSIX and empty values', () => {
    expect(detectSystemLanguage({ env: { LANG: 'C', LC_ALL: '' }, readFiles: false, intlLocale: 'ko-KR' })).toBe('ko')
  })
  it('falls back to the ICU locale (Windows / macOS GUI launches)', () => {
    expect(detectSystemLanguage({ env: {}, readFiles: false, intlLocale: 'ja-JP' })).toBe('ja')
    expect(detectSystemLanguage({ env: {}, readFiles: false, intlLocale: 'zh-CN' })).toBe('zh')
  })
  it('falls back to en when nothing is known', () => {
    expect(detectSystemLanguage({ env: {}, readFiles: false, intlLocale: '' })).toBe('en')
  })
})

describe('resolveLang', () => {
  it('follows the system for auto / blank', () => {
    expect(resolveLang('auto', { env: {}, readFiles: false, intlLocale: 'zh-CN' }).native).toBe('简体中文')
    expect(resolveLang('', { env: { LANG: 'de_DE.UTF-8' }, readFiles: false }).code).toBe('de')
  })
  it('accepts an explicit code case-insensitively', () => {
    expect(resolveLang('KO')).toEqual({ code: 'ko', native: '한국어', label: '韩语' })
  })
  it('passes through an unknown code as its own name', () => {
    expect(resolveLang('xx').native).toBe('xx')
  })
})

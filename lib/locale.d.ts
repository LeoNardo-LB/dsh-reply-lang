import type { LangInfo } from './lang.ts';
/** `zh_CN.UTF-8` / `zh-CN` / `zh` → `zh`; `C` / `POSIX` → null. */
export declare function parsePosixLocale(value: string): string | null;
/** `zh-Hans-CN` / `en_US` / `ja` → primary language subtag. */
export declare function parseBcp47(locale: string): string | null;
export interface DetectOptions {
    env?: Record<string, string | undefined>;
    intlLocale?: string;
    /** Set false in tests or non-Linux hosts to skip /etc locale files. */
    readFiles?: boolean;
}
/**
 * Best-effort system language, all three desktop platforms:
 * 1. POSIX env (LC_ALL > LC_MESSAGES > LANG) — Linux and macOS shells.
 * 2. /etc/locale.conf and /etc/default/locale — Linux desktops whose GUI
 *    process inherits no LANG.
 * 3. ICU default locale via Intl — Windows (user region format) and macOS.
 * 4. `en`.
 */
export declare function detectSystemLanguage(options?: DetectOptions): string;
/** Resolve a configured language setting (`auto` follows the system). */
export declare function resolveLang(setting: string, options?: DetectOptions): LangInfo;

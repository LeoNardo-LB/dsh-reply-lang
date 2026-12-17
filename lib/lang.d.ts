/**
 * Language vocabulary and script-share statistics. Pure data and pure
 * functions only — no Node built-ins — so the browser half can import it.
 */
import type { ScriptStats } from './types.ts';
export interface LangInfo {
    code: string;
    native: string;
    label: string;
}
/** Selectable languages. `native` is what the model reads in a reminder. */
export declare const LANGS: readonly LangInfo[];
export declare function targetScripts(code: string): readonly string[];
/**
 * Count letters inside and outside the target script(s) of `lang`.
 * Punctuation, digits, whitespace and symbols are ignored on both sides.
 */
export declare function scriptStats(text: string, lang: string): ScriptStats;

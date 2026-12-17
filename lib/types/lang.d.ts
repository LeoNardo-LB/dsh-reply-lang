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
 * Measure how much of `text` is in the target script(s) of `lang`.
 *
 * Target letters are counted per character (one Han character is one unit);
 * non-target letters are counted per word (one run of letters is one unit),
 * so an identifier such as `toSessionLike` counts once instead of 13 times.
 * A Chinese paragraph that quotes code therefore still reads as on target.
 * Punctuation, digits, whitespace and symbols are ignored on both sides.
 */
export declare function scriptStats(text: string, lang: string): ScriptStats;

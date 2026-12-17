import Schema from '@deepseek-ai/schemastery';
import type { ResolvedConfig } from './types.ts';
/**
 * Every field is `.volatile()`: the Host projects them onto the settings
 * surface and writes them in place (hot-reloaded, no remount).
 */
export declare const Config: Schema<Schemastery.ObjectS<NoInfer<{
    enabled: Schema<boolean, boolean, "volatile-defined">;
    mode: Schema<string, string, "volatile-defined">;
    everyN: Schema<number, number, "volatile-defined">;
    thinkingLang: Schema<string, string, "volatile-defined">;
    replyLang: Schema<string, string, "volatile-defined">;
    driftThreshold: Schema<number, number, "volatile-defined">;
    exemptAfter: Schema<number, number, "volatile-defined">;
    systemText: Schema<string, string, "volatile-defined">;
    shortText: Schema<string, string, "volatile-defined">;
    strongText: Schema<string, string, "volatile-defined">;
    correctionText: Schema<string, string, "volatile-defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    enabled: Schema<boolean, boolean, "volatile-defined">;
    mode: Schema<string, string, "volatile-defined">;
    everyN: Schema<number, number, "volatile-defined">;
    thinkingLang: Schema<string, string, "volatile-defined">;
    replyLang: Schema<string, string, "volatile-defined">;
    driftThreshold: Schema<number, number, "volatile-defined">;
    exemptAfter: Schema<number, number, "volatile-defined">;
    systemText: Schema<string, string, "volatile-defined">;
    shortText: Schema<string, string, "volatile-defined">;
    strongText: Schema<string, string, "volatile-defined">;
    correctionText: Schema<string, string, "volatile-defined">;
}>>, "plain">;
/**
 * Tolerant reader: accepts a root Volatile ref, per-field refs, a partial
 * object, or nothing, and always returns a complete config with sane bounds.
 */
export declare function normalizeConfig(config: unknown): ResolvedConfig;

import type { TemplateVars } from './templates.ts';
import type { Decision, ResolvedConfig, ScriptStats, SessionView, Strength } from './types.ts';
export declare function stampFor(view: SessionView, cfg: ResolvedConfig): string;
/** Share of letters belonging to languages other than the target script. */
export declare function otherShare(stats: ScriptStats | null): number | null;
/** Adaptive mode watches the most recent assistant/message: its reasoning is
 * measured against the thinking language, its visible text against the reply
 * language. If either drifted (other-language share above the threshold) the
 * very next step gets strong + correction. */
export declare function strengthFor(view: SessionView, cfg: ResolvedConfig): Strength;
export declare function decideReminder(view: SessionView, cfg: ResolvedConfig, vars: TemplateVars): Decision;
/** The two fixed sentences placed at the head and tail of the system prompt. */
export declare function renderSystemText(cfg: ResolvedConfig, vars: TemplateVars): string;

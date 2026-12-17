import type { TemplateVars } from './templates.ts';
import type { Decision, ResolvedConfig, SessionView, Strength } from './types.ts';
export declare function stampFor(view: SessionView, cfg: ResolvedConfig): string;
/** Adaptive mode downgrades to the short reminder while the reasoning stays
 * on target and escalates to strong + correction once it drifts. */
export declare function strengthFor(view: SessionView, cfg: ResolvedConfig): Strength;
export declare function decideReminder(view: SessionView, cfg: ResolvedConfig, vars: TemplateVars): Decision;
/** The two fixed sentences placed at the head and tail of the system prompt. */
export declare function renderSystemText(cfg: ResolvedConfig, vars: TemplateVars): string;

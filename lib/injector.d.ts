import type { TemplateVars } from './templates.ts';
import type { Decision, ResolvedConfig, ScriptStats, SessionView, Strength } from './types.ts';
export declare function stampFor(view: SessionView, cfg: ResolvedConfig): string;
/** Share of letters belonging to languages other than the target script. */
export declare function otherShare(stats: ScriptStats | null): number | null;
/** Whether the latest assistant/message contains reasoning or reply text whose
 * other-language share exceeds cfg.driftThreshold. */
export declare function isDrifting(view: SessionView, cfg: Pick<ResolvedConfig, 'driftThreshold'>): boolean;
/** Adaptive mode watches the most recent assistant/message: its reasoning is
 * measured against the thinking language, its visible text against the reply
 * language. If either drifted the very next step gets strong + correction. */
export declare function strengthFor(view: SessionView, cfg: ResolvedConfig): Strength;
/** Render the reminder for an explicit strength; 'none' means a silent (exempted) step. */
export declare function reminderWithStrength(view: SessionView, cfg: ResolvedConfig, vars: TemplateVars, strength: Strength): Decision;
export declare function decideReminder(view: SessionView, cfg: ResolvedConfig, vars: TemplateVars): Decision;
/** The two fixed sentences placed at the head and tail of the system prompt. */
export declare function renderSystemText(cfg: ResolvedConfig, vars: TemplateVars): string;

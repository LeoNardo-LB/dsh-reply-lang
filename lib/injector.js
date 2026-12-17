/**
 * Injection decision: which reminder text the runtime snapshot carries for
 * the step about to run. The first line is a stamp that changes exactly as
 * often as the chosen mode injects; DSH's snapshot deduplication (deep-equal
 * against the retained snapshot) then appends the reminder once per stamp and
 * skips it on every step in between.
 */
import { renderTemplate } from "./templates.js";
export function stampFor(view, cfg) {
    switch (cfg.mode) {
        case 'session-once': return '会话';
        case 'per-step': return '步 ' + String(view.seq);
        case 'every-n': return '批次 ' + String(Math.floor(view.stepInTurn / cfg.everyN));
        case 'adaptive':
        case 'per-turn':
        default: return '回合 ' + String(view.turnBoundarySeq ?? 0);
    }
}
/** Share of letters belonging to languages other than the target script. */
export function otherShare(stats) {
    if (stats === null || stats.ratio === null)
        return null;
    return 1 - stats.ratio;
}
/** Whether the latest assistant/message contains reasoning or reply text whose
 * other-language share exceeds cfg.driftThreshold. */
export function isDrifting(view, cfg) {
    const last = view.lastAssistant;
    if (last === null)
        return false;
    return [last.reasoning, last.reply].some((stats) => {
        const share = otherShare(stats);
        return share !== null && share > cfg.driftThreshold;
    });
}
/** Adaptive mode watches the most recent assistant/message: its reasoning is
 * measured against the thinking language, its visible text against the reply
 * language. If either drifted the very next step gets strong + correction. */
export function strengthFor(view, cfg) {
    if (cfg.mode !== 'adaptive')
        return 'strong';
    if (view.lastAssistant === null)
        return 'short';
    return isDrifting(view, cfg) ? 'strong+correction' : 'short';
}
function bodyFor(strength, cfg, vars) {
    if (strength === 'short')
        return renderTemplate(cfg.shortText, vars);
    const strong = renderTemplate(cfg.strongText, vars);
    return strength === 'strong+correction' ? strong + '\n\n' + renderTemplate(cfg.correctionText, vars) : strong;
}
/** Render the reminder for an explicit strength; 'none' means a silent (exempted) step. */
export function reminderWithStrength(view, cfg, vars, strength) {
    const stamp = stampFor(view, cfg);
    const text = strength === 'none' ? '' : '（语言提醒 · ' + stamp + '）\n' + bodyFor(strength, cfg, vars);
    return { text, strength, stamp };
}
export function decideReminder(view, cfg, vars) {
    return reminderWithStrength(view, cfg, vars, strengthFor(view, cfg));
}
/** The two fixed sentences placed at the head and tail of the system prompt. */
export function renderSystemText(cfg, vars) {
    return renderTemplate(cfg.systemText, vars);
}
//# sourceMappingURL=injector.js.map
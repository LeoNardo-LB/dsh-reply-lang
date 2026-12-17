/**
 * dsh-reply-lang host half: two fixed system-prompt sentences (head/tail),
 * one runtime-snapshot reminder whose stamp changes only as often as the
 * configured mode injects, an optional read-only stats route for the settings
 * page, and a volatile-aware enable switch.
 */
import { normalizeConfig } from "./config.js";
import { Config } from "./config.js";
import { detectSystemLanguage, resolveLang } from "./locale.js";
import { decideReminder, isDrifting, reminderWithStrength, renderSystemText } from "./injector.js";
import { ReminderExemption } from "./exemption.js";
import { scanSession, subagentLabelOf } from "./session-scan.js";
import { StatsCollector } from "./stats.js";
export const name = 'dsh-reply-lang';
export const inject = ['systemPrompt'];
export { Config };
/** Read-only JSON endpoint the settings page polls (GET/HEAD only). */
export const STATS_PATH = '/plugins/dsh-reply-lang/stats';
function mount(ctx, systemText, reminderFor) {
    const disposers = [];
    try {
        // Earliest behaviour instruction the model reads.
        disposers.push(ctx.systemPrompt.section({ name: 'reply-lang-head', order: -90, text: systemText }));
        // Last line of the system prompt, after DEPLOYMENT_PERSONA_SUFFIX (10200).
        disposers.push(ctx.systemPrompt.section({ name: 'reply-lang-tail', order: 10250, text: systemText }));
        // Closes the runtime snapshot: the last thing before generation.
        disposers.push(ctx.systemPrompt.context({ name: 'reply-lang-reminder', order: 250, text: reminderFor }));
    }
    catch (error) {
        for (const dispose of disposers) {
            try {
                dispose();
            }
            catch { /* best effort */ }
        }
        throw error;
    }
    return disposers;
}
function sessionIdOf(session) {
    if (session === null || typeof session !== 'object')
        return '';
    const id = session.id;
    return typeof id === 'string' ? id : '';
}
export function apply(ctx, config) {
    const collector = new StatsCollector();
    const exemption = new ReminderExemption();
    const read = () => normalizeConfig(config);
    // Session titles for the stats panel: the host folds them from the log; we
    // only read the snapshot. Kept optional so a host without the service still works.
    let titleOf = null;
    ctx.inject(['sessionTitle'], (scope) => {
        const service = scope.sessionTitle;
        if (service === undefined)
            return;
        titleOf = (session) => {
            try {
                const snapshot = service.get(session);
                return snapshot !== undefined && snapshot !== null && typeof snapshot.title === 'string' ? snapshot.title : '';
            }
            catch {
                return '';
            }
        };
    });
    const vars = () => {
        const cfg = read();
        return { thinking: resolveLang(cfg.thinkingLang).native, reply: resolveLang(cfg.replyLang).native };
    };
    const reminderFor = (context) => {
        const cfg = read();
        const assembly = context;
        const session = assembly?.session ?? assembly?.agent?.session;
        const thinking = resolveLang(cfg.thinkingLang);
        const reply = resolveLang(cfg.replyLang);
        const view = scanSession(session, thinking.code, reply.code);
        const vars = { thinking: thinking.native, reply: reply.native };
        const base = decideReminder(view, cfg, vars);
        // Consecutive-failure exemption: after N ineffective strongest reminders
        // this session goes silent until the model returns to the target language.
        const sessionId = sessionIdOf(session);
        const strength = exemption.decide(sessionId, isDrifting(view, cfg), base.strength, cfg.exemptAfter);
        const decision = strength === base.strength ? base : reminderWithStrength(view, cfg, vars, strength);
        // Subagent-origin sessions never get a session/title; fall back to the
        // label on their subagent/descriptor event (the name the UI shows).
        const hostTitle = titleOf !== null ? titleOf(session) : '';
        const title = hostTitle !== '' ? hostTitle : (subagentLabelOf(session) ?? '');
        collector.record(sessionId, view, decision, cfg.mode, Date.now(), title);
        return decision.text;
    };
    let active = [];
    const disposeAll = () => {
        const previous = active;
        active = [];
        for (const dispose of previous) {
            try {
                dispose();
            }
            catch { /* best effort */ }
        }
    };
    const sync = () => {
        if (read().enabled) {
            if (active.length === 0)
                active = mount(ctx, () => renderSystemText(read(), vars()), reminderFor);
        }
        else {
            disposeAll();
        }
    };
    ctx.effect(() => {
        sync();
        return disposeAll;
    }, 'reply-lang.registrations()');
    // `enabled` and the texts are volatile: the Host mutates them in place and
    // fires this event instead of re-running apply().
    ctx.effect(() => ctx.on('loader/volatile-update', sync), 'reply-lang.volatile()');
    // Stats for the settings page; stays inactive in profiles without a web server.
    ctx.inject(['webServer'], (scope) => {
        scope.effect(() => scope.webServer.register({
            kind: 'exact',
            path: STATS_PATH,
            resource: () => new Response(JSON.stringify(collector.snapshot(detectSystemLanguage())), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }),
        }), 'reply-lang.stats()');
    });
}
//# sourceMappingURL=index.js.map
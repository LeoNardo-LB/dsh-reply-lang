/**
 * dsh-reply-lang host half: two fixed system-prompt sentences (head/tail),
 * one runtime-snapshot reminder whose stamp changes only as often as the
 * configured mode injects, an optional read-only stats route for the settings
 * page, and a volatile-aware enable switch.
 */
import { normalizeConfig } from "./config.js";
import { Config } from "./config.js";
import { detectSystemLanguage, resolveLang } from "./locale.js";
import { decideReminder, renderSystemText } from "./injector.js";
import { scanSession } from "./session-scan.js";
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
    const read = () => normalizeConfig(config);
    const vars = () => {
        const cfg = read();
        return { thinking: resolveLang(cfg.thinkingLang).native, reply: resolveLang(cfg.replyLang).native };
    };
    const reminderFor = (context) => {
        const cfg = read();
        const assembly = context;
        const session = assembly?.session ?? assembly?.agent?.session;
        const thinking = resolveLang(cfg.thinkingLang);
        const view = scanSession(session, thinking.code);
        const reply = resolveLang(cfg.replyLang).native;
        const decision = decideReminder(view, cfg, { thinking: thinking.native, reply });
        collector.record(sessionIdOf(session), view, decision, cfg.mode);
        // TEMP-DEBUG (remove after diagnosis)
        const s = session;
        const proto = s !== null && s !== undefined && typeof s === 'object' ? Object.getOwnPropertyNames(Object.getPrototypeOf(s)).slice(0, 18).join('|') : '-';
        const typed = s;
        const at = (n) => { try {
            const e = typed?.eventAt?.(n);
            return e === undefined ? 'undef' : String(e.type);
        }
        catch (err) {
            return 'throw:' + String(err).slice(0, 40);
        } };
        const seqNum = typeof typed?.seq === 'number' ? typed.seq : -1;
        const types = [];
        for (let k = 1; k <= 6; k += 1)
            types.push(at(seqNum - k));
        const debug = '[rl-debug] typeof=' + typeof s + ' proto=' + proto + ' seq=' + String(typed?.seq) + ' eventAt=' + typeof typed?.eventAt + ' recent=' + types.join(',') + ' boundary=' + String(view.turnBoundarySeq) + ' steps=' + String(view.stepInTurn) + ' id=' + String(s?.id).slice(0, 8);
        return decision.text + '\n' + debug;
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
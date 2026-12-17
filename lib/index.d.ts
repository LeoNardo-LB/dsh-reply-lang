import { Config } from './config.ts';
export declare const name = "dsh-reply-lang";
export declare const inject: string[];
export { Config };
/** Read-only JSON endpoint the settings page polls (GET/HEAD only). */
export declare const STATS_PATH = "/plugins/dsh-reply-lang/stats";
interface Contribution {
    name: string;
    order: number;
    text: string | ((context?: unknown) => string);
}
interface SystemPromptLike {
    section(def: Contribution): () => void;
    context(def: Contribution): () => void;
}
interface WebServerLike {
    register(route: {
        kind: 'exact';
        path: string;
        resource: (request: unknown) => Response;
    }): () => void;
}
/** The host sessionTitle service (title snapshot projection). */
interface SessionTitleLike {
    get(session: unknown): {
        title?: unknown;
    } | undefined;
}
/** Minimal structural view of the Cordis context we touch. */
export interface HostContext {
    systemPrompt: SystemPromptLike;
    webServer?: WebServerLike;
    effect(setup: () => (() => void) | void, label?: string): void;
    on(event: string, listener: () => void): () => void;
    inject(deps: string[], callback: (scope: HostContext & {
        webServer: WebServerLike;
    } & {
        sessionTitle?: SessionTitleLike;
    }) => void): void;
}
export declare function apply(ctx: HostContext, config: unknown): void;

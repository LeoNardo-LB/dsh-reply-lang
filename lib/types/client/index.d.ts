/**
 * dsh-reply-lang browser half: one settings.section registered while the
 * Host serves the `reply-lang` configuration form (same wiring as
 * dsh-zh-thinking / dsh-keepalive).
 */
import type { ReactNode } from 'react';
import type { SettingsScope } from './SettingsTab.tsx';
export { SettingsTab } from './SettingsTab.tsx';
export type { SettingsScope, SettingsTabProps } from './SettingsTab.tsx';
/** Client services required before activation. */
export declare const inject: string[];
interface SlotRegistration {
    name: 'settings.section';
    id: string;
    order: number;
    label: () => string;
    inject: () => {
        scope: SettingsScope;
    };
}
/** Minimal structural view of the Cordis client context we touch. */
interface ClientContext {
    effect(setup: () => (() => void) | void, label?: string): void;
    slots: {
        inject(ownerKey: string, register: () => void): void;
        register(options: SlotRegistration, component: (props: {
            scope: SettingsScope;
        }) => ReactNode): unknown;
    };
    configForms: {
        whileServed(namespaces: string[], register: (served: string[]) => (() => void) | void): () => void;
        get(namespace: string): SettingsScope;
    };
}
export declare function apply(ctx: ClientContext): void;

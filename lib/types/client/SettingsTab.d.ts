/**
 * dsh-reply-lang settings tab. Laid out like DSH's own Settings page: a page
 * title, one rounded card per group, and a divider-per-row list whose left
 * side is a 14px title with a 12px description and whose right side is the
 * control (host Switch / Input primitives where available). Every control
 * writes straight into the Host configuration form; the four copy fields keep
 * a local draft and save on demand; the last group polls the stats route.
 */
import { Component } from 'react';
import type { ReactNode } from 'react';
export interface SettingsScope {
    subscribe(listener: () => void): () => void;
    getSnapshot(): {
        value?: Record<string, unknown>;
        writable?: boolean;
    };
    set(field: string, value: unknown): Promise<unknown>;
}
export interface SettingsTabProps {
    scope: SettingsScope;
}
interface BoundaryProps {
    children: ReactNode;
}
interface BoundaryState {
    error: Error | null;
}
/** Render-time failures surface as text instead of blanking the whole slot entry. */
export declare class SettingsErrorBoundary extends Component<BoundaryProps, BoundaryState> {
    state: BoundaryState;
    static getDerivedStateFromError(error: Error): BoundaryState;
    render(): ReactNode;
}
export declare function SettingsTab(props: SettingsTabProps): ReactNode;
export {};

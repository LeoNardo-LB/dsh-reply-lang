/**
 * dsh-reply-lang settings tab: every control writes straight into the Host
 * configuration form (hot-reloaded); the textareas keep a local draft and
   save on demand; the bottom block polls the read-only stats route.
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
export declare function SettingsTab(props: SettingsTabProps): React.ReactNode;
export {};

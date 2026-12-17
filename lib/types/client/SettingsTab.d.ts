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
export declare function SettingsTab(props: SettingsTabProps): React.ReactNode;

/**
 * Single boundary to the host UI primitives served through the client
 * module table (same pattern as dsh-keepalive). Loaded once at module
 * evaluation; null when the host omits the module, in which case the tab
 * renders one error state instead of crashing the slot. Icon exports are
 * resolved through a pick-chain because 0.1.7 renamed *14/*16 to *Regular/*Medium.
 */
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
export interface PrimitivesModule {
    readonly Button: (props: {
        variant?: 'primary' | 'ghost' | 'outline' | 'toolbar';
        size?: 'md' | 'sm';
        icon?: ReactNode;
        className?: string;
        children?: ReactNode;
    } & ButtonHTMLAttributes<HTMLButtonElement>) => ReactNode;
    readonly Input: (props: {
        icon?: ReactNode;
        className?: string;
    } & InputHTMLAttributes<HTMLInputElement>) => ReactNode;
    readonly StateDot: (props: {
        state: 'done' | 'warning' | 'ongoing' | 'error';
        size?: number;
        className?: string;
    }) => ReactNode;
    readonly Toast: (props: {
        text: string;
        icon?: ReactNode;
        onDone: () => void;
    }) => ReactNode;
    readonly Switch?: (props: {
        checked: boolean;
        onChange: (checked: boolean) => void;
        label?: string;
        disabled?: boolean;
        title?: string;
        className?: string;
    }) => ReactNode;
    readonly Menu?: (props: {
        open: boolean;
        anchor: ReactNode;
        items: readonly {
            id: string;
            label: ReactNode;
            icon?: ReactNode;
            danger?: boolean;
        }[];
        selectedId?: string;
        onSelect: (id: string) => void;
        onClose: () => void;
        align?: 'start' | 'end';
        side?: 'bottom' | 'top' | 'right';
        portal?: boolean;
        className?: string;
    }) => ReactNode;
    readonly IconChevronDownOutline14?: (props: {
        size?: number;
        className?: string;
    }) => ReactNode;
    readonly IconCheckOutline14: (props: {
        size?: number;
        className?: string;
    }) => ReactNode;
    readonly IconRefreshOutline16: (props: {
        size?: number;
        className?: string;
    }) => ReactNode;
}
export declare const P: PrimitivesModule | null;
/** Non-null view for components rendered below the availability gate. */
export declare const U: PrimitivesModule;

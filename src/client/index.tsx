/**
 * dsh-reply-lang browser half: one settings.section registered while the
 * Host serves the `reply-lang` configuration form (same wiring as
 * dsh-zh-thinking / dsh-keepalive).
 */
import type { ReactNode } from 'react'
import { SettingsErrorBoundary, SettingsTab } from './SettingsTab.tsx'
import type { SettingsScope } from './SettingsTab.tsx'

export { SettingsTab } from './SettingsTab.tsx'
export type { SettingsScope, SettingsTabProps } from './SettingsTab.tsx'

/** Client services required before activation. */
export const inject = ['slots', 'configForms']

/** The Host entry id; also the configForms namespace the tab reads and writes. */
const NS = 'reply-lang'

interface SlotRegistration {
  name: 'settings.section'
  id: string
  order: number
  label: () => string
  inject: () => { scope: SettingsScope }
}

/** Minimal structural view of the Cordis client context we touch. */
interface ClientContext {
  effect(setup: () => (() => void) | void, label?: string): void
  slots: {
    inject(ownerKey: string, register: () => void): void
    register(options: SlotRegistration, component: (props: { scope: SettingsScope }) => ReactNode): unknown
  }
  configForms: {
    whileServed(namespaces: string[], register: (served: string[]) => (() => void) | void): () => void
    get(namespace: string): SettingsScope
  }
}

export function apply(ctx: ClientContext): void {
  ctx.effect(() =>
    ctx.configForms.whileServed([NS], () => {
      const scope = ctx.configForms.get(NS)
      return ctx.slots.inject('settings.section', () =>
        ctx.slots.register(
          { name: 'settings.section', id: 'reply-lang', order: 60, label: () => '思考与回复语言', inject: () => ({ scope }) },
          function ReplyLangSettingsTab(props: { scope: SettingsScope }): ReactNode {
            return (
              <SettingsErrorBoundary>
                <SettingsTab scope={props.scope} />
              </SettingsErrorBoundary>
            )
          },
        ),
      )
    }),
  'reply-lang: settings section')
}

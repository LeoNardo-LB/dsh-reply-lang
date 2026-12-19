/**
 * dsh-reply-lang browser half: the bundle's own configuration on the Plugins
 * page (`plugins.bundle.config`, keyed by the package name), registered while
 * the Host serves the `reply-lang` namespace. DSH renders a plugin's own
 * configuration on its Plugins page, not in Settings, so no
 * `settings.section` is registered (same wiring as dsh-keepalive).
 */
import type { ReactNode } from 'react'
import { SettingsErrorBoundary, SettingsTab } from './SettingsTab.tsx'
import type { SettingsScope } from './SettingsTab.tsx'

export { SettingsTab } from './SettingsTab.tsx'
export type { SettingsScope, SettingsTabProps } from './SettingsTab.tsx'

/** Client services required before activation. */
export const inject = ['slots', 'configForms']

/** The Host entry id; also the configForms namespace the page reads and writes. */
const NS = 'reply-lang'

/**
 * Owner props the Plugins page renders a `plugins.bundle.config` entry with:
 * it requests `view: 'page'` only, and `form` stays undefined for bundle
 * configuration (a bundle page may hold several entries). The tab reads its
 * own `configForms` scope through `inject`, so neither owner prop is used.
 */
export interface BundleConfigViewProps {
  readonly view: 'summary' | 'page'
  readonly form?: unknown
}

interface SlotRegistration {
  name: 'plugins.bundle.config'
  /** The bundle's package name: the page renders the entry on that bundle's detail page. */
  key: string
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
      return ctx.slots.inject('plugins.bundle.config', () =>
        ctx.slots.register(
          { name: 'plugins.bundle.config', key: 'dsh-reply-lang', inject: () => ({ scope }) },
          function ReplyLangBundleConfig(props: { scope: SettingsScope }): ReactNode {
            return (
              <SettingsErrorBoundary>
                <SettingsTab scope={props.scope} />
              </SettingsErrorBoundary>
            )
          },
        ),
      )
    }),
  'reply-lang: bundle configuration')
}

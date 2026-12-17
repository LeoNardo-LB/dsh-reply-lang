/** Runtime stylesheet injection: one idempotent <style data-plugin-css> tag, all
 * values on --dsw-alias-* tokens so light/dark themes follow the host. */
import cssText from './reply-lang.css'

const STYLE_TAG = 'dsh-reply-lang'

export function injectStyles(): void {
  if (typeof document === 'undefined') return
  const selector = 'style[data-plugin-css=' + JSON.stringify(STYLE_TAG) + ']'
  if (document.querySelector(selector) !== null) return
  const style = document.createElement('style')
  style.setAttribute('data-plugin-css', STYLE_TAG)
  style.textContent = cssText
  document.head.append(style)
}

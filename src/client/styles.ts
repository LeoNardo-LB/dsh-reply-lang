/** Runtime stylesheet injection: one idempotent <style data-plugin-css> tag,
 * all values on --dsw-* theme tokens so light/dark themes follow the host.
 * On client HMR the old tag survives in the DOM; the text is replaced with the
 * newly imported CSS so a hot-reloaded module never keeps stale styles. */
import cssText from './reply-lang.css'

const STYLE_TAG = 'dsh-reply-lang'

export function injectStyles(): void {
  if (typeof document === 'undefined') return
  const selector = 'style[data-plugin-css=' + JSON.stringify(STYLE_TAG) + ']'
  const existing = document.querySelector(selector)
  if (existing !== null) {
    if (existing.textContent !== cssText) existing.textContent = cssText
    return
  }
  const style = document.createElement('style')
  style.setAttribute('data-plugin-css', STYLE_TAG)
  style.textContent = cssText
  document.head.append(style)
}

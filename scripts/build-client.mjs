/**
 * Build the browser half (src/client -> lib/client.js) in the DSH client
 * module-table format. React and the primitives module stay external and are
 * resolved from the loader table at runtime (see src/client/primitives.ts).
 */
import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const cssToStringPlugin = {
  name: 'rl-css-to-string',
  setup(buildApi) {
    buildApi.onLoad({ filter: /\.css$/ }, (args) => ({
      contents: 'export default ' + JSON.stringify(readFileSync(args.path, 'utf8')),
      loader: 'js'
    }))
  }
}

const EXTERNALS = ['react', 'react/jsx-runtime', '@deepseek-ai/cordis', '@deepseek-ai/dsh-client-ui-primitives', '@deepseek-ai/dsh-client-ui-primitives/client']

const BANNER = `window.__ModuleLoader__.load({
	id: "dsh-reply-lang",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });`
const FOOTER = `
		return module.exports;
	}
});`

const result = await build({
  entryPoints: ['src/client/index.tsx'],
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  jsx: 'automatic',
  loader: { '.ts': 'ts', '.tsx': 'tsx' },
  external: EXTERNALS,
  plugins: [cssToStringPlugin],
  write: false,
  banner: { js: BANNER },
  footer: { js: FOOTER },
})

const output = result.outputFiles[0]
if (output === undefined) throw new Error('esbuild produced no output')
mkdirSync(dirname('lib/client.js'), { recursive: true })
writeFileSync('lib/client.js', output.text)
console.log('built lib/client.js (' + output.text.length + ' bytes)')

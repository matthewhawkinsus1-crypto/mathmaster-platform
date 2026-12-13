import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { preloadOnlyWhatIsMissing } from './scripts/lib/modulePreload.mjs'
import { BROWSER_CARRIES_DISTRICT } from './src/platform/district/browserCarriesDistrict.js'

/*
 * A BUILD MUST BE ABLE TO NAME ITSELF.
 *
 * `npm run build:firebase` injects VITE_MATHMASTER_GIT_SHA and _BUILT_AT so a
 * deployed bundle can say which commit it came from. A plain `vite build` did
 * not, so any build made outside that script reported "unknown" — and "unknown"
 * is exactly the answer that makes a stale-cache report unanswerable.
 *
 * This fills them in when they are absent, and never overwrites them, so the
 * Firebase script stays authoritative for a real deploy. A checkout with no git
 * history simply leaves them unset and the stamp reads "dev", which is honest.
 */
const fillBuildIdentity = () => {
  if (!process.env.VITE_MATHMASTER_GIT_SHA) {
    const result = spawnSync('git', ['rev-parse', '--short=12', 'HEAD'], { encoding: 'utf8' })
    const sha = result.status === 0 ? String(result.stdout || '').trim() : ''
    if (sha) process.env.VITE_MATHMASTER_GIT_SHA = sha
  }
  if (!process.env.VITE_MATHMASTER_BUILT_AT) {
    process.env.VITE_MATHMASTER_BUILT_AT = new Date().toISOString()
  }
}

/*
 * The pilot results report's three test-cycle options (gradebook, answersHold,
 * followUp) are the server's alone: the browser's build folds them away
 * (functions/shared/testCyclePolicy.mjs pilotCheckOptionsOf), so its first load
 * is byte for byte what it was without them. In node, where nothing defines
 * it, it reads undefined: the server carries the options. Vite merges this
 * plugin's `define` with the config's own.
 */
const leavePilotCheckOptionsOut = {
  name: 'leave-pilot-check-options-out',
  config: () => ({ define: { 'globalThis.__BROWSER_LEAVES_OUT_PILOT_CHECK_OPTIONS__': 'true' } }),
}

// https://vite.dev/config/
export default defineConfig(() => {
  fillBuildIdentity()
  // Each import()'s preload list names only files not already loaded when it
  // runs (scripts/lib/modulePreload.mjs): the rest were bytes on every
  // student's first load that told the browser nothing.
  const preload = preloadOnlyWhatIsMissing()
  return {
    plugins: [react(), preload.plugin, leavePilotCheckOptionsOut],
    // THE BROWSER CARRIES ITS DISTRICT: its one switch, as a constant the build
    // folds (src/platform/district/browserCarriesDistrict.js). Off, as shipped,
    // every one of the 22 writes builds to exactly today's code: not one
    // first-load byte. In node, where nothing defines it, it reads undefined:
    // off as well.
    define: { 'globalThis.__BROWSER_CARRIES_DISTRICT__': JSON.stringify(BROWSER_CARRIES_DISTRICT) },
    build: {
      // dist/.vite/manifest.json: what each chunk loads, for the student
      // first-load budget (scripts/check-first-load-budget.mjs). Hosting ignores
      // dot-directories, so it is never deployed.
      manifest: true,
      modulePreload: { resolveDependencies: preload.resolveDependencies },
    },
    resolve: {
      // The shared graders under functions/shared import mathjs, and so does
      // the browser's own code. When a developer has installed the Functions
      // dependencies (functions/node_modules), a bare import from that tree
      // would otherwise resolve to a SECOND mathjs copy in the bundle — and
      // browser/server grading parity depends on one mathjs parser.
      dedupe: ['mathjs'],
      // Firestore imports re2js (~50 KB gzip, the largest library in a
      // student's first load) only for the regex expressions of Firestore
      // Pipelines, which MathMaster does not use: a stub that throws stands in
      // (src/platform/runtime/re2jsNotBundled.js,
      // tests/platform/firstLoadRe2jsAlias.test.mjs).
      alias: [
        { find: /^re2js$/, replacement: fileURLToPath(new URL('./src/platform/runtime/re2jsNotBundled.js', import.meta.url)) },
      ],
    },
  }
})

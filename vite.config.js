import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { preloadOnlyWhatIsMissing } from './scripts/lib/modulePreload.mjs'
import { TEACHER_GUIDES } from './src/platform/teacher/guides/teacherGuidesSwitch.js'
import { MOVING_EXPLANATIONS } from './functions/shared/learningDesignSwitches.mjs'
import { CLASSWORK_NOTES } from './functions/shared/learningDesignSwitches.mjs'
import { BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT } from './src/platform/district/browserCarriesDistrict.js'
import { COURSE_CALCULATOR_RULE } from './src/platform/policies/courseCalculatorSwitch.js'
import { NEW_STUDENT_VIEW } from './src/platform/student/newStudentViewSwitch.js'
import { NEW_STUDENT_VIEW_ON_DEMAND } from './scripts/lib/studentHomeOnDemand.mjs'
import { CALCULATOR_TECHNIQUES } from './functions/shared/learningDesignSwitches.mjs'
import { currentDistrictFeatures } from './functions/shared/districtFeatures.mjs'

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

// https://vite.dev/config/
export default defineConfig(() => {
  fillBuildIdentity()
  // Each import()'s preload list names only files not already loaded when it
  // runs (scripts/lib/modulePreload.mjs): the rest were bytes on every
  // student's first load that told the browser nothing.
  const preload = preloadOnlyWhatIsMissing()
  return {
    plugins: [react(), preload.plugin],
    // THE BROWSER CARRIES ITS DISTRICT: its one switch, as a constant the build
    // folds (src/platform/district/browserCarriesDistrict.js). Off, as shipped,
    // every one of the 22 writes builds to exactly today's code: not one
    // first-load byte. In node, where nothing defines it, it reads undefined:
    // off as well. The role-wide lists' switch (QUERIES_ASK_BY_DISTRICT, the
    // same module) folds the same way: off, the seven list queries build to
    // exactly today's.
    define: {
      'globalThis.__BROWSER_CARRIES_DISTRICT__': JSON.stringify(BROWSER_CARRIES_DISTRICT),
      'globalThis.__QUERIES_ASK_BY_DISTRICT__': JSON.stringify(QUERIES_ASK_BY_DISTRICT),
      // The no-calculator rule for grades 6 and 7 (src/platform/policies/courseCalculatorSwitch.js).
      'globalThis.__COURSE_CALCULATOR_RULE__': JSON.stringify(COURSE_CALCULATOR_RULE),
      'globalThis.__NEW_STUDENT_VIEW__': JSON.stringify(NEW_STUDENT_VIEW),
      // Teacher help (src/platform/teacher/guides/teacherGuidesSwitch.js), OFF as shipped.
      'globalThis.__TEACHER_GUIDES__': JSON.stringify(TEACHER_GUIDES),
      // Calculator technique items (functions/shared/learningDesignSwitches.mjs), OFF
      // as shipped: the tool and every technique branch fold out of the build.
      'globalThis.__CALCULATOR_TECHNIQUES__': JSON.stringify(CALCULATOR_TECHNIQUES),
      // Worked examples whose steps move (the same module), OFF as shipped: folded out.
      'globalThis.__MOVING_EXPLANATIONS__': JSON.stringify(MOVING_EXPLANATIONS),
      // Classwork's fill-in-the-word notes (the same module), OFF as shipped: folded out.
      'globalThis.__CLASSWORK_NOTES__': JSON.stringify(CLASSWORK_NOTES),
      // Student goals, read from the checked-in district profile so there is one
      // true/false to change (studentGoals, OFF for every district as shipped):
      // off, the student's My goal panel is in no built file
      // (tests/platform/studentGoalPanelFold.test.mjs).
      'globalThis.__STUDENT_GOALS__': JSON.stringify(currentDistrictFeatures().studentGoals === true),
    },
    build: {
      // dist/.vite/manifest.json: what each chunk loads, for the student
      // first-load budget (scripts/check-first-load-budget.mjs). Hosting ignores
      // dot-directories, so it is never deployed.
      manifest: true,
      modulePreload: { resolveDependencies: preload.resolveDependencies },
      // The student goals modules only declare things: importing one runs nothing.
      // Said here, a build with the switch off drops them whole; without it their
      // top-level constants stay in the Path screen's file and every file name
      // that follows from it moves. Read by the build only; with the switch on it
      // changes nothing, as all of them are used.
      rolldownOptions: { treeshake: { moduleSideEffects: [{ test: /\/(?:src\/components\/student\/goals\/[^/]+|src\/platform\/student\/studentGoalModel|src\/services\/studentGoalService|src\/components\/teacher\/goals\/[^/]+|src\/platform\/teacher\/goalEvidenceModel|src\/services\/goalEvidenceService|functions\/shared\/studentGoals)\.(?:js|jsx|mjs)$/, sideEffects: false }] } },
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
        // With the new student view on, today's Home is not in the first load. Off, there is no such alias.
        ...(NEW_STUDENT_VIEW ? NEW_STUDENT_VIEW_ON_DEMAND : []),
      ],
    },
  }
})

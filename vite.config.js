import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { preloadOnlyWhatIsMissing } from './scripts/lib/modulePreload.mjs'
import { joinFirstLoad } from './scripts/lib/firstLoadChunks.mjs'
import { printedOnItsOwn } from './scripts/lib/printedOnItsOwn.mjs'
import { TEACHER_GUIDES } from './src/platform/teacher/guides/teacherGuidesSwitch.js'
import { TEACHER_FIRST_DAY } from './src/platform/teacher/firstDay/firstDaySwitch.js'
import { YOUR_SCHOOL } from './src/platform/admin/yourSchoolSwitch.js'
import { MOVING_EXPLANATIONS } from './functions/shared/learningDesignSwitches.mjs'
import { CLASSWORK_NOTES } from './functions/shared/learningDesignSwitches.mjs'
import { NOTES_WATCH_IT } from './functions/shared/learningDesignSwitches.mjs'
import { NOTES_PROGRESS } from './functions/shared/learningDesignSwitches.mjs'
import { NOTES_EXAMPLES } from './functions/shared/learningDesignSwitches.mjs'
import { HELD_RESULTS_WAIT } from './functions/shared/learningDesignSwitches.mjs'
import { BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT } from './src/platform/district/browserCarriesDistrict.js'
import { OWN_SETTINGS, ownSettingsConstants } from './src/platform/district/ownSettingsSwitch.js'
import { CURRENT_DISTRICT_ID } from './functions/shared/districtProfileData.mjs'
import { SCREENS_FOLLOW_DISTRICT } from './src/platform/district/browserCarriesDistrict.js'
import { CURRENT_DISTRICT_ID as SCREENS_DISTRICT } from './functions/shared/districtProfileData.mjs'
import { COURSE_CALCULATOR_RULE } from './src/platform/policies/courseCalculatorSwitch.js'
import { NEW_STUDENT_VIEW } from './src/platform/student/newStudentViewSwitch.js'
import { SHOW_MAINTENANCE } from './src/platform/maintenance/maintenanceSwitch.js'
import { PATH_DATA_DISPLAYS } from './functions/shared/dataDisplaySwitch.mjs'
import { DISTRICT_CALENDAR_SETS, PACING_BY_DISTRICT } from './functions/shared/pacingCalendars.mjs'
import { PLACE_A_POINT } from './functions/shared/placePointSwitch.mjs'
import { LIVE_CHALLENGE_CAREFUL_CLOCK, LIVE_CHALLENGE_FAIR_GUESSING, LIVE_CHALLENGE_PACE_SHOWN } from './functions/shared/liveChallengeSwitches.mjs'
import { NEW_STUDENT_VIEW_ON_DEMAND } from './scripts/lib/studentHomeOnDemand.mjs'
import { CALCULATOR_TECHNIQUES } from './functions/shared/learningDesignSwitches.mjs'
import { TEACHING_SETTINGS } from './functions/shared/teachingSettingsSwitch.mjs'
import { TEACHING_SETTINGS_AI } from './functions/shared/teachingSettingsSwitch.mjs'
import { CLASS_RULES, LATE_PASS_CHOICES, LATE_POINTS, LESSON_RULES, OWN_CLASS_CHOICES } from './functions/shared/teachingSettingsSwitch.mjs'
import { PLANE_SPACE } from './functions/shared/learningDesignSwitches.mjs'
import { MASTERED_NEEDS_HARDER_RIGHT, RECORD_RIGHT_BY_DOK } from './functions/shared/learningDesignSwitches.mjs'
import { currentDistrictFeatures } from './functions/shared/districtFeatures.mjs'
import { GRAB_THE_GRAPH } from './src/tools/transformations/grabTheGraphSwitch.js'
import { DISTRICT_ADMIN_SCREENS } from './src/platform/roles/districtAdminScreens.js'
import { districtSetupConstant } from './src/platform/roles/districtSetupScreens.js'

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
  // What sign-in, Home and a teacher's Home always load in full comes as a few
  // joined files, not two hundred (scripts/lib/firstLoadChunks.mjs).
  const firstLoad = joinFirstLoad()
  return {
    plugins: [printedOnItsOwn(), react(), preload.plugin, firstLoad.plugin],
    // THE BROWSER CARRIES ITS DISTRICT: its one switch, as a constant the build
    // folds (src/platform/district/browserCarriesDistrict.js). On as shipped
    // since R3; off, every one of the 22 writes builds to exactly the code
    // before it: not one first-load byte. In node, where nothing defines it,
    // it reads undefined: off as well. The role-wide lists' switch
    // (QUERIES_ASK_BY_DISTRICT, the same module) folds the same way. On as
    // shipped since R4; off, the seven list queries build to exactly the
    // queries before it.
    define: {
      'globalThis.__BROWSER_CARRIES_DISTRICT__': JSON.stringify(BROWSER_CARRIES_DISTRICT),
      'globalThis.__QUERIES_ASK_BY_DISTRICT__': JSON.stringify(QUERIES_ASK_BY_DISTRICT),
      // The screens read and save the district's own copy of the seven settings
      // (src/platform/district/ownSettingsSwitch.js), OFF as shipped: folded out.
      ...ownSettingsConstants(OWN_SETTINGS, CURRENT_DISTRICT_ID),
      // Another district's teacher sees their own district's screens (the same module): off, folded away too.
      'globalThis.__SCREENS_FOLLOW_DISTRICT__': JSON.stringify(SCREENS_FOLLOW_DISTRICT),
      // Whose tools the browser is built with: a student of any other asks for theirs (AuthProvider.jsx).
      'globalThis.__SCREENS_DISTRICT__': JSON.stringify(SCREENS_FOLLOW_DISTRICT ? SCREENS_DISTRICT : null),
      // The no-calculator rule for grades 6 and 7 (src/platform/policies/courseCalculatorSwitch.js).
      'globalThis.__COURSE_CALCULATOR_RULE__': JSON.stringify(COURSE_CALCULATOR_RULE),
      'globalThis.__NEW_STUDENT_VIEW__': JSON.stringify(NEW_STUDENT_VIEW),
      'globalThis.__SHOW_MAINTENANCE__': JSON.stringify(SHOW_MAINTENANCE),
      // Teacher help (src/platform/teacher/guides/teacherGuidesSwitch.js), OFF as shipped.
      'globalThis.__TEACHER_GUIDES__': JSON.stringify(TEACHER_GUIDES),
      // A new teacher's first day (src/platform/teacher/firstDay/firstDaySwitch.js), OFF as shipped: folded out.
      'globalThis.__TEACHER_FIRST_DAY__': JSON.stringify(TEACHER_FIRST_DAY),
      // Administration's "Your school" page (src/platform/admin/yourSchoolSwitch.js), OFF as shipped.
      'globalThis.__YOUR_SCHOOL__': JSON.stringify(YOUR_SCHOOL),
      // Each district paced by its own teaching calendars, or by none (functions/shared/pacingCalendars.mjs), OFF as
      // shipped: folded out. On, it is the list itself: the browser asks no server and fetches no file for it.
      'globalThis.__PACING_CALENDARS__': JSON.stringify(PACING_BY_DISTRICT ? DISTRICT_CALENDAR_SETS : false),
      // A plot drawn as question material (functions/shared/dataDisplaySwitch.mjs).
      'globalThis.__PATH_DATA_DISPLAYS__': JSON.stringify(PATH_DATA_DISPLAYS),
      // Points placed on a number line (functions/shared/placePointSwitch.mjs).
      'globalThis.__PLACE_A_POINT__': JSON.stringify(PLACE_A_POINT),
      // Calculator technique items (functions/shared/learningDesignSwitches.mjs), OFF
      // as shipped: the tool and every technique branch fold out of the build.
      'globalThis.__CALCULATOR_TECHNIQUES__': JSON.stringify(CALCULATOR_TECHNIQUES),
      // Worked examples whose steps move (the same module), OFF as shipped: folded out.
      'globalThis.__MOVING_EXPLANATIONS__': JSON.stringify(MOVING_EXPLANATIONS),
      // A teacher's starting values for a new lesson (functions/shared/teachingSettingsSwitch.mjs), OFF as shipped: folded out.
      'globalThis.__TEACHING_SETTINGS__': JSON.stringify(TEACHING_SETTINGS),
      // The built-in AI's proposals for them (the same module), OFF as shipped: folded out.
      'globalThis.__TEACHING_SETTINGS_AI__': JSON.stringify(TEACHING_SETTINGS_AI),
      // The rules on a lesson, and points off for late days (the same module), both OFF as shipped: folded out.
      'globalThis.__LESSON_RULES__': JSON.stringify(LESSON_RULES),
      'globalThis.__LATE_POINTS__': JSON.stringify(LATE_POINTS),
      'globalThis.__LATE_PASS_CHOICES__': JSON.stringify(LATE_PASS_CHOICES),
      'globalThis.__CLASS_RULES__': JSON.stringify(CLASS_RULES),
      'globalThis.__OWN_CLASS_CHOICES__': JSON.stringify(OWN_CLASS_CHOICES),
      // Classwork's fill-in-the-word notes (the same module), OFF as shipped: folded out.
      'globalThis.__CLASSWORK_NOTES__': JSON.stringify(CLASSWORK_NOTES),
      // "Watch it" on a note card (the same module), OFF as shipped: folded out. It plays a moving example, so it needs both.
      'globalThis.__NOTES_WATCH_IT__': JSON.stringify(NOTES_WATCH_IT && CLASSWORK_NOTES && MOVING_EXPLANATIONS),
      // The teacher sees who finished the notes (the same module), OFF as shipped: folded out. It needs the notes.
      'globalThis.__NOTES_PROGRESS__': JSON.stringify(NOTES_PROGRESS && CLASSWORK_NOTES),
      // "Finish the example" note cards (the same module), OFF as shipped: folded out. They need the notes.
      'globalThis.__NOTES_EXAMPLES__': JSON.stringify(NOTES_EXAMPLES && CLASSWORK_NOTES),
      // Plane Space (the same module), OFF as shipped: the tool is in no file of the build.
      'globalThis.__PLANE_SPACE__': JSON.stringify(PLANE_SPACE),
      // A Live Challenge round's clock from its question (functions/shared/liveChallengeSwitches.mjs), OFF as shipped.
      'globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__': JSON.stringify(LIVE_CHALLENGE_CAREFUL_CLOCK),
      'globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__': JSON.stringify(LIVE_CHALLENGE_FAIR_GUESSING),
      'globalThis.__LIVE_CHALLENGE_PACE__': JSON.stringify(LIVE_CHALLENGE_PACE_SHOWN),
      // Mastered needs a harder question right (the same module), both OFF as shipped.
      'globalThis.__RECORD_RIGHT_BY_DOK__': JSON.stringify(RECORD_RIGHT_BY_DOK),
      'globalThis.__MASTERED_NEEDS_HARDER_RIGHT__': JSON.stringify(MASTERED_NEEDS_HARDER_RIGHT),
      // Held Quiz and Test results wait for the release (the same module), OFF as shipped: folded out.
      'globalThis.__HELD_RESULTS_WAIT__': JSON.stringify(HELD_RESULTS_WAIT),
      // Student goals, read from the checked-in district profile so there is one
      // true/false to change (studentGoals, OFF for every district as shipped):
      // off, the student's My goal panel is in no built file
      // (tests/platform/studentGoalPanelFold.test.mjs).
      'globalThis.__STUDENT_GOALS__': JSON.stringify(currentDistrictFeatures().studentGoals === true),
      // Grab the Graph (src/tools/transformations/grabTheGraphSwitch.js), OFF as shipped.
      'globalThis.__GRAB_THE_GRAPH__': JSON.stringify(GRAB_THE_GRAPH),
      // The district administrators' screens (src/platform/roles/districtAdminScreens.js): off, every screen builds
      // to exactly today's code.
      'globalThis.__DISTRICT_ADMIN_SCREENS__': JSON.stringify(DISTRICT_ADMIN_SCREENS),
      // Adding a new district's teachers, classes and students on those tabs (districtSetupScreens.js), OFF as shipped.
      'globalThis.__DISTRICT_SETUP_SCREENS__': districtSetupConstant({ tabs: DISTRICT_ADMIN_SCREENS }),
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
      rolldownOptions: { output: { codeSplitting: firstLoad.codeSplitting }, treeshake: { moduleSideEffects: [{ test: /\/(?:src\/components\/student\/goals\/[^/]+|src\/platform\/student\/studentGoalModel|src\/services\/studentGoalService|src\/components\/teacher\/goals\/[^/]+|src\/platform\/teacher\/goalEvidenceModel|src\/services\/goalEvidenceService|functions\/shared\/studentGoals)\.(?:js|jsx|mjs)$/, sideEffects: false }] } },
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

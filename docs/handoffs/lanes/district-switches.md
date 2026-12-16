# Lane: district switches

Branch `claude/lane-district-switches`, cut from `claude/district-platform-phase2`.
The small, independent items that make what a district sees and has a matter of its profile
(`docs/plans/2026-12-08-district-platform-priorities.md`, items 28, 27, 14, 19, 18, 5d, then 16).

Nothing here is deployed, nothing writes to production data, and nothing the current district sees changes.

## Where the lane stands (2026-12-16, 21:30 UTC)

**Last gated head:** `21ca9ddfb`. It carries the spine `fba6151e0` (integration G; `main` `88f2b6c1a`) merged in at `8d10fb77b`, then one commit: the coverage test counts only what a workflow step can run.

The full gate on that head was green, and it ran the two-district rehearsal:
- lint 0; builds 0; first-load within baseline;
- shards 5305 / 5230 / 5319 (+2 skipped) / 5516, 0 fail;
- doc tests 2001; rules 406/406;
- all 33 emulator suites exit 0, two-district rehearsal 28/28;
- text-pinned OK; dependency advisories at or below the record;
- ledger 0: 162 hunks, a 21, b 54, c 15, d 72, e 0.

**Done since 14:30:**
- The pending patch's first commit (the spine's CI-rehearsal) was not applied: `main`'s #797 had already put the step and the 45-minute cap on the spine. The second commit is `21ca9ddfb`.
- The on-main move of #791, #792 and #795 was done on the spine (`2eeba65f0`, `69e2eb765`).
- `slice-patches/pending-spine-ci-rehearsal.patch` is spent.

**Slices for `main` from this lane** (`slice-patches/`, README rows):

| Slice | Base | Commit | Tree | sha256 | State |
|---|---|---|---|---|---|
| CI-rehearsal | `9865dcece` | `9766efd9d` | `94bb1e087` | `c822e857…` | On `main` as #797 |
| CI-reading | `c0801f902` | `7fcec5064` | `626b90a8e` | `bf279e8ce57986aeae7a0e78a011f252a6ab80ac5cf284b0eeebd47decc6d030` | For the audit, then the owner's yes. Gate green on `88f2b6c1a`; applies on `c0801f902` with its tests and mutations passing there |

**A second, independent check of all of the above (a successor session, 22:20 UTC).** It was started without knowing the first session was still running. It built the merge, the commit and the slice on its own, in separate worktrees, before it saw them pushed. It pushed none of that: only this note. What it found:
- **The same trees.** Its own cut of the slice on `c0801f902` gave tree `626b90a8e`, and `git am` of `CI-reading.patch` (sha256 as in the table) on `c0801f902` reproduces it. Its lane head had tree `8d83e10f0`: `21ca9ddfb`'s tree plus `slice-patches/K2.patch` and `K2-merge-resolution.patch`, which the spine's merge removes and it had kept. No other difference.
- **The merge, read like code.** Since the merge base `9ce5083a7` the spine changed 42 files and the lane 5. Only `slice-patches/README.md` is in both (the spine leaves the folder out; the lane's copy is kept). The 39 files the spine changed outside `slice-patches/` are the spine's byte for byte, so nothing is doubled.
- **The pending patch.** Every line its first commit adds is on the spine: the test file's part reverse-applies exactly, and the workflow has the step, its comment and the 45-minute cap (less one blank line before the step). The second commit applied as written.
- **The lane's gate on that tree, green:** lint; both builds; first-load within baseline; ledger 0 (162 hunks); text-pinned OK; shards 5305 / 5230 / 5319 (+2 skipped) / 5516; tools 2001; every check of the "Tool tests, audits, builds and lint" job; functions 272 = 272 against the spine, every definition identical. Emulator suites, each exit 0: every one `full-platform-suite.yml` runs except the last, among them rules 406, break rehearsal 31, **two-district rehearsal 28 of 28**, district jobs 15, record district 13, callable boundaries 73. **Not run:** `test:callable-isolation:emulator` (the run reached its time limit) and the dependency advisories check.
- **The slice's gate on `c0801f902` itself** (the first gate was on `88f2b6c1a`): lint 0; builds 0; first-load within baseline; ledger 0; functions 268 = 268, every definition identical; shards 5283 / 5304 (+2 skipped) / 5457 / 5111, 0 fail; tools 2001; rules 348/348; text-pinned OK. The other emulator suites were not run on it.
- **Four mutations of `full-platform-suite.yml`, on `c0801f902`:** the rehearsal's step replaced by a comment naming its script; the step with `if: false`; its job with `if: false`; the step removed. `main`'s own test passes the first three. With the slice all four fail.
- **For the lead, before CI-reading is opened:** the commit message inside `CI-reading.patch` ends with a session link line. Leave it out of the pull request's commit, or let the squash drop it.
- `main` is `c0801f902` and the spine `cfb71b6c1` (documents only since `fba6151e0`); neither is merged here. Nothing is owed by this lane.

## Done

| Item | What | Where |
| --- | --- | --- |
| 28 | A count of the places the program **decides** something by TEKS, STAAR, CCMR or TSIA, pinned per file so it may only go down: 169 places in 66 files on 2026-12-10. No code changed. | `tests/platform/texasLogicGuard.test.mjs`, `tests/platform/helpers/texasLogicScan.mjs` |
| 27 | AI assistance is a district switch, `aiAssist` (needs no slot), ON for the current district. Off: `authorAssignmentWithAI`, `repairAssignmentQuestionWithAI` and `authorHonorsAssignmentWithGemini` refuse with `failed-precondition` after checking who is calling and before anything is read, reserved or sent; the five controls that call them are not drawn. | `functions/shared/districtFeatures.mjs`, `districtFeatureGate.mjs`, `districtProfileData.mjs`; `functions/authoringFunctions.js` (one line in the shared runner), `functions/entry.js` (one line); `src/platform/district/districtLaterScreens.js` (new), `src/services/assignmentAiService.js`, `src/AssignmentIntakeBase.jsx`, `src/AssignmentQuestionEditorBase.jsx`, `src/components/teacher/LessonPreflightModal.jsx`; tests `districtLaterScreens.test.mjs` (new), `districtFeatureGate.test.mjs`, `districtProfile.test.mjs`, `newTeacherViewDistrict.test.mjs` |
| 14 | The discipline tracker's Google Form (id, entry ids, checkboxes, period answers, which checkbox each violation is) is the setting `disciplineForm` of the district's profile. The platform default is no form: the tracker then records and messages families and posts nowhere (a run reads and writes nothing; a new tap gets form state `none`; the screen offers no Send now and the principal's report does not mention a form). The current district's form is in its profile data, pinned by a test to the values the program held; what it posts is unchanged. | `functions/shared/districtProfile.mjs` (`disciplineFormProblems`), `districtProfileData.mjs`, `disciplineTracker.mjs` (no form constant, no `formOption`; `formOptionsFor`), `functions/lib/disciplineFormBatch.js`, `functions/disciplineFunctions.js`; `src/components/teacher/DisciplineTracker.jsx`, `src/platform/teacher/disciplineTrackerModel.js`; tests `disciplineTracker`, `disciplineFormBatch`, `disciplineCallables`, `disciplineTrackerScreen`, `districtProfile`, `districtRecord` |
| 19 | The student's Grades screen in a district with no gradebook read-back (`studentGradebookView` off) is MathMaster's own grades alone: no card, no "did not load" line, no gradebook's name. The server's refusal now says it is the district's switch (`details.districtFeatureOff`), and the student's gradebook service answers that as "nothing to show", the state every student screen already draws as nothing. On for the current district: its students see what they always have. | `functions/functionsCommon.js` (`requireDistrictFeature` adds the details), `src/services/districtFeatureRefusal.js` (new), `src/services/myTeamsGradesService.js`; tests `myTeamsGradesClient`, `districtFeatureGate`, `myTeamsGradeRender` |
| 18 | Google Classroom is behind the switch `lmsSync` (needs the `lms` slot; ON for the current district; a profile with `lms: none` and the switch on is refused). **Server:** 28 callables refuse after checking who is calling and before the database is touched, and 4 scheduled jobs do nothing (`queueClassroomGradeCheckpoints`, `queueClassroomSectionGradeCheckpoints`, `drainClassroomPushQueue`, `publishWeeklyPathGrades`); 7 functions are excused with the reason (sign-in linking, the OAuth return address, the launch-link readers, the two grade triggers). **Screens:** no Setup tab in either teacher view, the workspace does not mount the Classroom screen, no "Repair / Repost Classroom" or "Force New Classroom Post" on an assignment, nothing is published or updated after a save, Preflight previews no posts, the weekly Path grades have no Classroom footer. | `functions/shared/districtFeatures.mjs`, `districtFeatureGate.mjs`, `districtConnectorCatalog.mjs`, `districtProfileData.mjs`; `functions/classroomFunctions.js`, `classroomSectionEntry.js`, `platformEntry.js`, `mathPathFunctions.js`; `src/platform/district/districtProfile.js`, `src/platform/teacher/nextView/teacherPlaces.js`, `src/app/teacher/TeacherWorkspace.jsx`, `assignmentsTabView.jsx`, `gradebookTabView.jsx`, `workspaceAssignmentActions.js`, `src/components/teacher/LessonPreflightModal.jsx`, `WeeklyPathGradePanel.jsx`, `src/TeacherSidebar.jsx` (a comment); tests `districtLmsGate` (new), `districtFeatureGate`, `districtProfile`, `newTeacherViewDistrict` |
| 5d | "Message a family" takes the district's time zone, passing grade, the family's word for the gradebook (new setting `familyGradebookName`, default "the gradebook") and the text channel with its messaging system's name from the district profile and its messaging connector. The outreach table no longer names a messaging system. For the current district the screen is sent exactly what it was (a test pins it in full). | `functions/shared/familyOutreachDistrict.mjs` (`outreachChoicesFromDistrict`), `functions/lib/familyOutreach.js`, `functions/shared/districtProfile.mjs`; tests `familyOutreach`, `familyOutreachServer`, `districtProfile` |

## In progress

Nothing. The six items are built; item 16 is written up below, not built.

## Next

The brief's list is finished. Item 16 is decided: it is not built now (see "Needs the lead"). The owner extended the list (see "Extended list"): item 1 (the item 18 wording) is written up for the lead; item 2 (dependency count and nightly check) is built; item 3 (time zone, server half) is written up for the lead, who chose (b) and (c); item 4 (what each advisory means) is written; item 5 (the scheduled jobs design) is written.

## How to verify

```
npm run lint
npm run build && node scripts/check-first-load-budget.mjs
npm run build:firebase
npm run test:platform -- --test-shard=N/4        # N = 1..4, two at a time
node scripts/functions-manifest.mjs --compare origin/main
```

## Gate results at `b1ae4c41` (this lane merged with the spine at `c3d53962`), 2026-12-10

Run in a separate worktree. Lint and both builds pass. First-load budget passes: signIn 136,815 bytes (ceiling 142,995), studentHome 705,704 (709,627), teacherHome 820,537 (828,676). Four shards: 5,260 + 5,030 + 5,213 + 4,997 = **20,500 tests, 20,497 pass, 0 fail, 3 skipped**. Tools: 2,001 tests, 0 fail, 1 skipped. Functions manifest against `origin/main`: 267 on both sides, every definition identical. Since `21643018` this lane added documents only.

## Earlier: gate results at `21643018` (the dependency check, merged with the spine at `b3a0b1ce`), 2026-12-10

Run in a separate worktree, nothing edited underneath it.

| Gate | Result |
| --- | --- |
| `npm run lint` | passes |
| `npm run build`, `npm run build:firebase` | pass |
| `node scripts/check-first-load-budget.mjs` | **passes.** signIn 136,822 bytes (ceiling 142,995), studentHome 705,714 (709,627), teacherHome 820,538 (828,676). The dependency check adds nothing to any page. |
| `npm run test:platform`, four shards | 5,164 + 5,138 + 5,265 + 4,918 = **20,485 tests, 20,482 pass, 0 fail, 3 skipped** (the 9 new tests included) |
| `node --test tests/tools/*.test.mjs` | 2,001 tests, 2,000 pass, 0 fail, 1 skipped |
| `node scripts/functions-manifest.mjs --compare origin/main` | 267 functions on both sides, every definition identical |

Earlier the same gates passed at `4b1ce9d0` (spine `0bb8e2cf`): 20,388 tests, 0 fail, 3 skipped.

This lane adds no code after `55cc9f70`; everything since is merges of the spine and this status file.

## Earlier: gate results at `f6ae2342` (the spine with all five lanes merged; this lane fast-forwarded to it), 2026-12-10

| Gate | Result |
| --- | --- |
| `npm run lint` | passes |
| `npm run build`, `npm run build:firebase` | pass |
| `node scripts/check-first-load-budget.mjs` | **passes.** signIn 136,811 bytes (ceiling 142,995), studentHome 705,695 (709,627), teacherHome 820,509 (828,676): the lead's change moved the grade-export projection out of a teacher's first load |
| `npm run test:platform`, four shards | 5,128 + 5,126 + 4,898 + 5,174 = **20,326 tests, 20,323 pass, 0 fail, 3 skipped** |
| `node --test tests/tools/*.test.mjs` | 2,001 tests, 2,000 pass, 0 fail, 1 skipped |
| `node scripts/functions-manifest.mjs --compare origin/main` | 267 functions on both sides, every definition identical |

Before that merge, at `54839adc` (the lane merged with the spine at `5a916e03`): the same gates passed with 20,174 tests, 20,171 pass, 0 fail, 3 skipped, and the budget check failed by 2 bytes on teacherHome (828,678 against 828,676), the build-to-build drift described below.

## Gate results at `ebd8fff1` (all six items, merged with `claude/district-platform-phase2` at `2ea8ec78`), 2026-12-10

| Gate | Result |
| --- | --- |
| `npm run lint` | passes |
| `npm run build`, `npm run build:firebase` | pass |
| `npm run test:platform`, four shards | 5,181 + 5,074 + 4,917 + 5,002 = **20,174 tests, 20,171 pass, 0 fail, 3 skipped** (the same 3 as before this lane; with item 28 alone it was 20,146 tests, 0 fail) |
| `node --test tests/tools/*.test.mjs` | 2,001 tests, 0 fail |
| `node scripts/functions-manifest.mjs --compare origin/main` | 267 functions on both sides, every definition identical |
| `node scripts/check-first-load-budget.mjs` | **fails by 3 bytes on teacherHome** (828,679 against 828,676). The lead's own head built at the same moment fails by 45 (828,721). See the next section: this lane makes a teacher's first load 3 bytes smaller and leaves a student's and the sign-in screen's unchanged. |

Every new or re-anchored test was mutation-checked (the behaviour was broken and the test seen to fail); each of the 32 LMS gate lines was removed in turn and seen to fail a test, and three that no test could see were taken out as redundant.

## For the lead: the first-load budget is at its ceiling before this lane adds anything

Measured on `claude/district-platform-phase2` as this lane was cut from it (commit `57734fe4`), production builds of the same source:
teacherHome 828,703 / 828,670 / 828,686 bytes against a ceiling of 828,676 (baseline 820,484 + 8,192). `origin/main` at `2b3f604c`: 828,656.
So `node scripts/check-first-load-budget.mjs` passes or fails by a few bytes from one build to the next, before any lane's change.

Why it moves: a first-load file names the later files by their content hash, and one small file carries the build's own stamp, so the gzip size of the same first load shifts by tens of bytes from build to build.

What this lane does about it: it compares every first-load file of the build before and after **with the hashes blanked**, file by file. Across all six items:

| Path | Files | What changed in length |
| --- | --- | --- |
| signIn | same 20 | nothing |
| studentHome | same 192 | nothing |
| teacherHome | same 236 | the district gate 680 → 657 bytes (gzip 370 → 352); the workspace 43,724 → 43,764 (gzip +13: it tells two later screens whether there is an LMS); the list of teacher panels +4 bytes (gzip +2). **Net: 3 bytes smaller, gzip.** |

It has not raised the baseline. Someone still has to take a few hundred bytes out of a teacher's first load (or decide the ceiling) before the check means anything again; that is not this lane's to decide.

How the lane stays out of the first load:

- **AI assistance** (item 27): the switch is not in `src/platform/district/districtProfile.js`. It is in `districtLaterScreens.js`, which imports nothing and is imported only by the AI service module, a file that is already fetched later. Imported by the three screens directly it became a file of its own and a first load grew by about 15 bytes (the list of later files it carries); that version was not kept.
- **The student's Grades screen** (item 19) asks nothing of the browser's copy of the switches: the server's refusal says it is the district's switch.
- **Google Classroom** (item 18): the three later screens that `src/app/lazyScreens.js` names (a file in every student's first load) are told by the teacher's workspace; importing the gate from them changed that file by 2 to 6 bytes each.

## Item 16 (sign-in from the identity connectors): not built, and what it would take

The lane's instruction was to build it only if it fits the first-load budget. It does not: the sign-in screen is the sign-in first load itself, so any change to what it offers adds bytes to it, and this lane adds none. It is also the path every student signs in through, and the claims it mints are the lead's.

What it would take, in two parts that should ship together (a screen that offers what the server refuses is worse than either alone):

1. **The server refuses a PIN sign-in where it is off.** One check at the top of `studentSignIn` (`functions/accountsFunctions.js`), before the throttle is read: `identity.pinSignInEnabled` of the district being signed in to. Today that is the current district (`resolveDistrictProfile()`); after identity keys (item 15) it is the district of the sign-in address (`/d/{name}`, decision Q8). Refuse with `failed-precondition` and a sentence a student can act on. A test in the style of `districtFeatureGate.test.mjs`: a stand-in district with PIN off is refused before the database is touched; the current district (PIN on) goes on. No first-load cost. Size: half a day, tests included.
2. **The screen offers what the district has.** `src/LoginScreen.jsx` is in the `signIn` path (136.8 KB against a ceiling of 143.0 KB, so there is room, but it is the first thing a student downloads). It needs a copy of two facts, held equal to the profile by a test as `CURRENT_DISTRICT_SWITCHES` is: whether the district signs in with Google, and whether student ID and PIN is offered (`districtConnectors.allForDistrict('identity')` on the server side). An import-free module of about 150 bytes and two conditions in the screen: about 0.2 KB gzip on the sign-in path. Someone has to decide to spend that, or cut as much elsewhere on that path.
3. **The wording a student reads when PIN is off** ("Sign in with your school Google account") is the owner's.

## Left as it is, on purpose

- **The Discipline Tracker's opening sentence still says "Campus Violation Tracker form"** for a district that has a form (`src/components/teacher/DisciplineTracker.jsx`). The screen learns whether there is a form, and its name, from the server when it loads; drawing the name from that answer would change the sentence for a moment on every load for the current district. It becomes the profile's `title` when the browser carries its district (item 10). The principal's report already uses the profile's title.
- `listDisciplineIncidents` now also answers `hasDistrictForm` and `districtFormTitle`. A browser newer than the functions (a release cut off between the two) treats a missing answer as "has a form" and words the report "the district form".
- Item 14 writes nothing new for the current district. For a district with no form a new tap is stored with `form.state: "none"` instead of `"pending"`; no such district exists.
- **Item 19 asks the server once per page load** in a district without the student gradebook view (one refused call, before anything is read), because a student's first load carries no copy of the switches and has no room for one. When the browser carries its district (item 10) the question is answered without a call.
- **Item 18 is the server and the teacher's controls, not every word.** Left for a district with no LMS, each harmless (nothing calls the server) but still naming Classroom: wording on student screens that mentions Google Classroom (`StudentAssignmentResult.jsx`, `assignmentWorkspaceView.jsx`, `StudentDashboardView.jsx`, `MyMathPathApp.jsx`, `WeeklyPathGoalPanel.jsx`, `LoginScreen.jsx`, about 30 lines); the launch-link handling in `App.jsx` (a district with no LMS has no such links); the lesson contract's `classroomIntegration` block and the AI request wording that asks for it; the administrator's `PreproductionReset` and the `ClassroomSyncReview` panel (opened only from a Classroom action); the new view's tab label "Google Classroom" (it should be the connector's label). The `lms` connector's label and these words belong to the work that adds a second LMS.
- **`teacherTabOn(tab)` now reads `teacher.<tab>` from `DISTRICT_SCREENS`** and the `TEACHER_TAB_SCREENS` table is gone: that is what paid for the LMS tab in a teacher's first load (the gate file went from 680 to 657 bytes).
- **Item 5d leaves the email compose window in the outreach table** ("Email (Outlook)" and its address): which mail system a district's staff use is not in the district profile yet. It belongs with the identity connector's facts when a district that uses another one is added.

## Needs the lead

- **Item 16: build it, and how.** The successor session (2026-12-10) found the brief's list otherwise finished and did not build item 16, as the brief requires when an item cannot fit the first load. What was found: part 2 (the sign-in screen offering what the district has) adds about 0.2 KB gzip to the `signIn` path, and the first load has no slack (the measurement is in the gate results below); part 1 (the server refusing a PIN sign-in where it is off) costs no first-load bytes, but on its own it would let the screen offer a sign-in the server refuses. Part 1 also reads the district being signed in to, which after identity keys (item 15) is the sign-in address's district, so it touches the sign-in path the lead owns. Options: (a) build both parts together once someone frees about 0.2 KB on `signIn` or decides to spend it (`signIn` itself is 136.8 KB against 143.0 KB, so only the ratchet's decision is missing); (b) build part 1 alone now, which changes nothing for the current district (PIN is on); (c) wait for item 10 (the browser carries its district) and item 15, and build part 2 from what the browser already holds. **Recommendation: (c), with part 1 built in the same change.** No district without PIN sign-in exists, so nothing is gained by building it earlier, and (c) adds no copy of the switches to the sign-in path.

  **Decided by the lead (2026-12-10): option (c).** Both parts are built together later, with item 10 (the browser carries its district) and item 15 (identity keys). Nothing is spent on the sign-in path now and no part is built alone. Not built in this lane.

## Extended list (the owner's yes, 2026-12-10)

The owner typed "yes to both switches lane items" into the lead's session (session_01L3q7PSFDwqr47go616HEWT) at 16:42 UTC on 2026-12-10; this session read it in that session's transcript before starting. The lead added a third item under the owner's "anything else … send out". Order: (1) the wording left under item 18, (2) the dependency count and nightly check, (3) priorities item 13, server half (the time zone from the district profile).

### 1. The wording left under item 18: needs the lead (written approach does not fit)

Found by reading every student screen that names Google Classroom:

- **Lines that draw only when there is something from Classroom** (a grade receipt, a launch link) need no change: a district with no LMS never has one. `StudentAssignmentResult.jsx` (the "Google Classroom shows …%" receipt), `StudentDashboardView.jsx` (the same, on Home), `assignmentWorkspaceView.jsx` (the same, on the assignment), `LoginScreen.jsx` "From Google Classroom: …" (a launch link).
- **Lines that draw for every student**, whatever the district: `StudentAssignmentResult.jsx` (two sentences ending "… or your Google Classroom score", on a closed assignment), `MyMathPathProgress.jsx` ("Sent to Google Classroom" is the exact grade …), `MyMathPathApp.jsx` (the teacher's preview note "Past weekly grades go to Google Classroom when publishing is on"), and `LoginScreen.jsx` (the teacher line "… Google Classroom sync in one place" and "Use the same Google account you connect to Google Classroom", on the sign-in path).
- **The new view's tab label** `tab('classroom', 'Google Classroom', …)` in `src/platform/teacher/nextView/teacherPlaces.js`.

Why the written approach does not fit:

- The student screens' parent is `App.jsx`, which is in every student's first load and does not know the district's switches. The gate (`src/platform/district/districtProfile.js`) is in a teacher's first load only: its chunk is **4,305 bytes gzip**, and studentHome has **3,890 bytes** of room (705,737 against 709,627). So "told by its parent" means App importing the gate, which does not fit and breaks "no path grows". Any smaller copy imported by App still grows studentHome. A screen importing a copy itself changes `lazyScreens.js`'s list (the rule this lane already holds). `LoginScreen.jsx` is the sign-in path, item 16's problem.
- The connector's label is in `functions/shared/districtConnectorCatalog.mjs`, which statically imports the TEAMS sync engine, server, attendance, grade export and roster code (about 66 KB gzip of source). Reading `districtConnector('lms').label` from the new view (through `districtWords.js`, which is not in a first load) would fetch all of that with the new view.

Options:
- (a) Student screens: wait for item 10 (the browser carries its district), then App hands each screen whether the district has an LMS, from what it already holds. Nothing is spent now. (b) A copy of one switch, imported by App: tens of bytes on studentHome; breaks "no path grows". (c) Drop the unconditional sentences for every district: changes the current district's words; not allowed.
- Tab label: (d) move each connector's `label` into an import-free module (`districtConnectorLabels.mjs`) that the catalog and `districtWords.js` both import, and read `lmsName` from it; a small catalog change, no first-load cost (`teacherPlaces.js` and `districtWords.js` are fetched with the new view). (e) Leave it: the tab exists only with `lmsSync`, which today only Google Classroom can carry, so the label is always right until a second LMS connector exists.

**Recommendation: (a) for the student screens, with item 10; (e) for the tab label now, and (d) in the change that adds a second LMS connector.** No district without an LMS exists, so nothing is shown wrongly today. Nothing was changed for this item.

### 2. Dependency advisories: measured, and a nightly check that may only go down (built)

Measured on 2026-12-10 with `npm audit --omit=dev --json` (it reads each lockfile; nothing was installed, upgraded or changed):

| Root | Critical | High | Moderate | Low | Total |
| --- | --- | --- | --- | --- | --- |
| `.` (the web app) | 1 | 5 | 1 | 0 | 7 |
| `functions/` | 2 | 4 | 14 | 0 | 20 |
| `functions-path-admin/` | 2 | 3 | 11 | 0 | 16 |

The high and critical ones, by package: root: `websocket-driver` (critical), `firebase`, `@firebase/firestore`, `@firebase/firestore-compat`, `@grpc/grpc-js` (npm's fix is `firebase@13.5.0`, a major version), `re2js`; `functions/`: `proxy-addr`, `websocket-driver` (critical), `@fastify/busboy`, `@grpc/grpc-js`, `body-parser`, `node-forge`; `functions-path-admin/`: the same without `@fastify/busboy`. Every one except the root's `firebase` group has a fix within its range. Nothing was fixed: that is a separate decision (the `firebase` one is a major upgrade of the browser's database library).

The check: `scripts/dependency-advisories-baseline.json` holds the six numbers; `scripts/check-dependency-advisories.mjs` runs the audit in the three roots and fails when a root has more high or critical than recorded (a lower count passes and says the record can come down; a night when npm cannot reach the registry fails too). `.github/workflows/dependency-advisories-nightly.yml` runs it at 09:41 UTC and by hand, read-only, with the shared setup, not called by `ci.yml`; `nightly-failure-issue.yml` lists it, so a failed night opens an issue. The first night is green (checked here: the same numbers). Tests: `tests/platform/dependencyAdvisories.test.mjs` (9 tests; each of nine behaviours broken in turn and seen to fail one).

For the questionnaire: "Production dependencies are audited every night against the public advisory database; a new high or critical advisory opens an issue." The wording in the questionnaire documents is the privacy lane's.

### 3. Priorities item 13, server half (the time zone from the profile): needs the lead (the places are not where the count puts them)

Found with two methods, at the spine `2f46d89d`:

- **Method 1, the text:** `'America/Chicago'` in the backend (`functions/**/*.js|mjs`, not `node_modules`): 21 places outside the profile itself. Ten module constants in shared modules (`sectionDeadline.mjs` `SCHOOL_TIME_ZONE`, `weeklyPathGrade.mjs` `WEEK_TIME_ZONE`, `latePass.mjs` `LATE_PASS_TIME_ZONE`, `supportDeadline.mjs`, `supportProfileModel.mjs`, `reducedWorkload.mjs`, `ccmrPlan.mjs`, `classRewardCatalog.mjs`, `overrideRetirementGate.mjs`, `disciplineTracker.mjs` `DISCIPLINE_TIME_ZONE`); four defaults in shared functions (`teamsSyncEngine.mjs` `teamsDay`, `myTeamsGrades.mjs` `planMyTeamsGrades`, `classTeamsOutlook.mjs` `planClassTeamsOutlook`, `teamsNotices.mjs` `shortTime`); six scheduled functions' `timeZone` (`gradingFunctions.js` 411 and 4119, `platformFunctions.js` 67, `disciplineFunctions.js` 443, `mathPathFunctions.js` 1774 and 1807); one comment (`latePassBonus.mjs`).
- **Method 2, what runs:** every shared module loaded, every export whose value is the zone (the ten constants above) and every exported function with a `timeZone` parameter (62), then every backend file searched for them. The backend reads a constant itself in **7** places (`gradingFunctions.js` 2081, 2088, 2363/2421; `lib/latePassSteps.js` 225; `lib/reviewMyWork.js` 172; `lib/testCycle.js` 50) and, on 68 further lines, makes 74 calls to a function that falls back to a module's zone: `testCycleFunctions.js` (41 lines, 42 calls: 1501, 1514, 1552, 2805, 3543 to 3767, 5137 to 5314), `gradingFunctions.js` (245, 305, 674, 822, 1242, 1243, 2393, 3213, 3562), `lib/reviewMyWork.js` (177, 495, 514, 594, 674, 713), `accountsFunctions.js` (1739, 1795, 1813), `mathPathFunctions.js` (1407, 1826, 3324), `lib/growthRewards.js` (272, 273), `lib/latePassSteps.js` 243, `lib/classRewardStore.js` 158, `lib/classTeamsOutlook.js` 64, `functionsCommon.js` 1332. Method 1 also found `lib/myTeamsGrades.js` 184 (`planMyTeamsGrades`), which method 2's parameter reading missed: the two lists were reconciled by hand.

Why the written approach does not work:

- **All fourteen shared modules that hold a zone are imported by the browser** (between 1 and 19 browser files each; `sectionDeadline.mjs`, `reducedWorkload.mjs` and `supportProfileModel.mjs` among them). A constant that reads the district profile pulls the profile into those bundles, some of them first loads. The item says not to touch the browser; these are the browser's code as much as the server's.
- **The six scheduled functions' zones are fixed when the functions deploy**, read at module load, and no backend file loads a shared `.mjs` synchronously. A per-district zone there is a design (the inventory, section 3.1: one schedule per zone, or an hourly job that checks each district's local time).
- **What is left is the backend's own 76 lines (7 reads, 69 lines of calls),** each of which would have to be handed the caller's zone (`districtTimeZone(request.auth)`). That is roughly twice the count, nothing in the item describes it, and most of the zone still lives inside shared functions that call each other with their own default (for example `submissionIngestion.mjs` → `sectionDeadline.mjs`), so threading it from the backend reaches only the outer call.

Options:
- (a) **Thread it from the backend:** one helper `districtTimeZone(auth)` beside `requireDistrictFeature` in `functionsCommon.js`; every one of the 76 backend lines passes it; the shared modules keep their constants as the browser's and the fallback. Shared-to-shared calls still use the module's zone. Behaviour identical for the current district; a large mechanical change across five domain modules.
- (b) **A request context:** the backend sets the caller's district once per request (Node's `AsyncLocalStorage`), and the shared modules ask one zone function that reads it on the server and the browser's own district in the browser. Reaches the shared-to-shared calls too; needs a light settings module the browser can afford (priorities item 13's own note: "do it with #10").
- (c) **Scheduled jobs:** decide the per-district schedule (one per zone, or hourly with a local-time check) before any of them reads the profile.

**Recommendation: (b), with item 10, and (c) decided before the second district; not (a).** (a) touches 76 lines and still leaves the zone inside the shared functions, which (b) would then redo. No district outside Texas's zone exists, so nothing is wrong today. Nothing was changed for this item.

### 4b. The server-side advisories, fixed (lock files only)

On the owner's go-ahead (read in the lead's transcript: "Lets take you recommendation on all open questions", 2026-12-10, 19:11 UTC), in the document's order, in `functions/` and `functions-path-admin/` only: `@grpc/grpc-js` 1.14.4 to 1.14.7 (`d7239e95`; see the 2026-12-11 note below on the test it broke); `body-parser` to 1.20.9 and `proxy-addr` 2.0.7 to 2.0.8 (in `ebe4c418`); `node-forge` 1.4.4, `@fastify/busboy` 3.2.7, `websocket-driver` 0.8.3 (in `995e06a5`). Every group passed every gate and the four emulator suites (rules 309, district guard 6 then 7, backfill 2, export and purge 3) before it was pushed; `@google-cloud/firestore` 7.11.6 and `firebase-admin` 12.7.0 never moved. Critical/high before and after: `functions/` 2/4 to 0/0, `functions-path-admin/` 2/3 to 0/0, the web app 1/5 unchanged (needs the major `firebase` 13; not touched). The nightly record is lowered to match, and the advisories document says what is closed and what remains.

### 4c. The web app's remaining advisories and Firebase 13 (assessed, nothing upgraded)

`docs/security/web-app-firebase-upgrade-assessment.md`. The six (1 critical, 5 high) are all outside what a browser receives (the built files searched, and the build's source maps list only Firebase's browser builds). Firebase 13.5.0, tried in a scratch copy and thrown away: 0 critical and 0 high; no name the app imports changed in a breaking way; every platform test and the 310 rules tests pass on Node 22. But every Firebase 13 package requires Node 24.12+, the rules-test library that fits it also requires Node 24, and the first download grows by about 11.5 KB (a student's Home over its ceiling by 7,775 bytes, a teacher's by 3,529). Recommendation: not before the questionnaire and not on its own; with a planned move to Node 24, after room is made in the first download. It ends with the questionnaire wording for today.

### 4. What each advisory means (written)

`docs/security/dependency-advisories-2026-12-10.md`: each critical and high advisory, how it comes in, whether its code runs in production (the browser build searched; the server libraries read for where they load each package, and our code searched for the calls that reach it), the fixing version (each checked as published) and the kind of change. In short: nothing flagged reaches a browser. On the server, `@grpc/grpc-js` runs and the request layer (`body-parser`, `proxy-addr`) probably does; every server fix is a patch inside the parent's range, a change to the lock file only. The web app's only route to zero is a major `firebase` 13 upgrade, which the document advises against doing for the questionnaire. Nothing was upgraded.

### 5. The scheduled jobs with more than one district (written)

`docs/plans/2026-12-10-scheduled-jobs-per-district-design.md`: the fourteen jobs, each with its schedule, zone, what it does, what it walks and the switch it checks. With a second district in another zone, ten are right in time as they are (they act on stored moments in time); six ask a feature switch with no caller, which answers only for the current district; four depend on the district's clock (Weekly Path week keys, the discipline form's period windows, the TEAMS window, the checkpoint finalizer's period ends). Recommendation: a per-district pass inside the request context for every job (A), and for the four local-time jobs an interval in UTC with a "due in this district's local time" check (C); never a job per district (B). About 182,000 runs a month against 179,000 today (the TEAMS window stays as it is, decided by the lead), whatever the number of districts. Includes what must not change for the current district, a whole-year schedule proof, questions for the lead and what stays the owner's.

### 6. The first server reader of a district's record (built; loaded by nothing)

Asked by the lead under the owner's standing words (read in the lead's transcript earlier: "Anything else we can get to IDLE hands we needs to go ahead and send out", 2026-12-10).

- `functions/lib/districtRecords.js`. `readDistrictRecord(id)` gives `{ id, record, settings }` or null. It reads `districts/{id}` and `districts/{id}/settings/policy`, the writer's own paths (`scripts/lib/districtRecordWriter.mjs`; a test holds them equal). `listActiveDistrictIds()` gives the ids whose status is `active`, sorted. `districtAllowsSignIn(id)` gives `{ allowed, code, reason }`: allowed only for a record that names the id it is filed under, passes `districtRecordProblems` and is `active`; `setup`, `suspended`, `ended`, `no-record` and `malformed` each have their own plain reason. `districtRecordsFor(db, { now, ttlMs })` makes a reader over any database (tests, scripts); the module's own functions use the functions' database.
- **Cache:** 60 seconds per server instance (`CACHE_MS`). A suspension is refused within a minute, and a sign-in reads two documents at most once a minute per district per instance. A failed read throws and is never kept; a missing record is an answer and is kept. `clearDistrictRecordCache()` empties it.
- **The switch** `refuseInactiveDistrict: false` is `DISTRICT_RECORD_SWITCHES` in the same file, not in `functions/shared/districtTenancy.mjs`: this lane's brief forbids editing that file. The lead may move it. With it off nothing calls `districtAllowsSignIn`.
- **Loaded by nothing:** a test reads every code file under `functions/` (comments excluded) and holds that none names the module. The functions manifest is unchanged, nothing is added to `src/`, and no collection is read that the tenancy inventory does not already list (`districts`, `districts/settings`).
- **Tests:** `tests/platform/districtRecords.test.mjs` has 9 tests on a fake database: every status, no record, two kinds of malformed, a name that is not an id, the sort, the cache's lifetime, clearing, and a failed read not kept. Each of 12 mutations was seen to fail a test, among them suspended allowed, an error cached as no record, the sort dropped, the lifetime off by one, the cache unused, clear doing nothing, the switch on, the settings path wrong, a file under `functions/` requiring it. `tests/integration/districtRecords` (port 8186; `npm run test:district-records:emulator`; a step in `full-platform-suite.yml`) has 4 tests: records written by the operator's writer read back exactly; only active districts listed, sorted; each status's answer; the default database and the cache. 3 mutations (suspended allowed, the sort reversed, clear doing nothing) each turned it red.

**Judgements the lead asked for:**

- **The current district before its record is written.** `districtAllowsSignIn` answers `allowed: false`, code `no-record`. I agree that this is right: the reader reports what is in the database, and it is the caller's switch, off today, that keeps it from mattering. One addition: the step that proposes turning `refuseInactiveDistrict` on should first check, in the same release, that `listActiveDistrictIds()` includes the current district and that `districtAllowsSignIn` answers `active` for it. Then the switch can never be turned on in front of a missing or malformed record. A read that fails, with the switch on, should refuse the sign-in with a "try again" message (the database being unreachable stops a sign-in anyway).
- **Whether the purge's "can people still sign in" check can use this reader as it is.** It can call it (`districtRecordsFor(db)` with the purge's own database). But while `refuseInactiveDistrict` is off, `code: 'ended'` says only what a sign-in *would* be told: nothing refuses anyone yet. So the purge must keep its own record check (`purgeAllowedByRecord`: `ended`, `endedAt`, retention passed), which needs dates the reader does not judge. It may add the reader's answer as a second check only once the switch is on in the deployed functions. The 60-second cache does not matter to a purge, which runs days after the contract ends, in a process of its own.
- **A per-district pass never runs on a record that is not valid** (the lead's change, 2026-12-10). `listActiveDistrictIds()` now answers only districts marked `active` whose record names the id it is filed under and passes `districtRecordProblems`, the same check `districtAllowsSignIn` uses. It also rechecks the status it read, in case a record changed after the query. `listDistrictRecordProblems()` answers the ones left out, each as `{ id, code, reason, problems }`, for a scheduled job to log and never to act on. It costs one query plus each district's two documents, through the same cache, and a failed read part-way through is never kept. Unit tests: 12 (four more mutations, each red: the malformed record listed, the id check dropped, a failed read swallowed, the status not rechecked). Emulator: the malformed record marked active is left out and reported (the "listed" mutation turns it red).

### The gates this lane runs (the lead's standing rule, 2026-12-11)

From 2026-12-11 a lane's gates include **every `npm run` step in `.github/workflows/full-platform-suite.yml`**:
- the steps already run before: lint, both builds, the first-load budget, the four shards, the tools tests and both functions manifests;
- **every emulator suite** in that file;
- the audits and validations: `audit:theme-colors`, `audit:answer-acceptance`, `audit:assignment-authoring-boundary`, `audit:legacy-assignment-source`, `validate:authoring-v5`, `release:path:verify`.

The four shards run in a checkout whose installed packages match CI's shard job: `npm ci` in the root, `functions/` and `functions-path-admin/`. No clock fakes in emulator suites, and no test that skips itself by the time of day.

**What this rule caught here, 2026-12-11.** Run on `deeda522`, everything passed except `test:challenge-finish`, which failed 7 of 642. The same 7 failed on the lead's `7192f48e`, and the suite passed on `origin/main`. The cause was this lane's `@grpc/grpc-js` patch meeting a test that faked `Date.now` around a real write: from 1.14.6 the library computes a call's deadline against that clock, and the write failed at once (`DEADLINE_EXCEEDED`). The record of the cause, the same file run on the same code (`deeda522`) with each version:

| `@grpc/grpc-js` | `liveChallengeServerSweep.test.mjs` |
| --- | --- |
| 1.14.4 | 31 of 31 pass |
| 1.14.5 | 31 of 31 pass |
| 1.14.6 | 24 of 31 (7 fail) |
| 1.14.7 | 24 of 31 (7 fail) |

**Decided by the lead:** 1.14.7 stays, and the test was fixed instead (export lane `8925bf727`; `tests/platform/integrationClockFakes.test.mjs` refuses a new clock fake). A pin to 1.14.5 was made here and dropped before it was pushed. This lane's `test:challenge-finish` goes green once it merges the spine that carries that fix.

### 7. The "off means off" ledger for pull request #777 (written)

`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`, asked by the lead on 2026-12-11. Every hunk of `functions/` and `src/` that differs from `origin/main` (147 files) was compared with the district stamp and the request wrapper taken out of both sides, and the 612 that remain were each put in one box: (a) 61 owner-approved, (b) 96 behind a switch that is off or loaded by nothing, (c) 376 no change for today's district, (d) 78 fixes, **(e) 1 unexplained**. The rules, workflows, scripts and lock files are classified too, none unexplained. The unexplained one, reported to the lead at once: `storeLessonNotesPdf` now checks the caller before its input and before reading the assignment (this lane's item 18). Decision 49 approves that ordering for eight other functions, not this one. Not changed here.

The switch table lists every switch the code ships, and `tests/platform/switchLedger.test.mjs` finds them in the code: objects named `DISTRICT_TENANCY` or `*_SWITCHES`, top-level true/false constants in `functions/` and `src/` (it found `SEAL_TEACHER_TOKENS`, which no list had), and the district feature switches. It fails on a switch with no row, a row with the wrong state, or a row for a switch that is gone. Seven mutations (a row removed, a wrong state, a stale row, a new tenancy switch, a new `*_SWITCHES` object, a new constant in `src/`, a constant flipped) each turned it red.

## Needs the owner

Answered on 2026-12-10: the owner accepted every recommendation on `docs/commercial/owner-decisions.md` (recorded in `docs/plans/2026-12-09-district-platform-decisions.md`, section 7). For this lane's three questions:

- **Wording for a district that declines AI assistance** (page item 28): **decided, keep the copy-only buttons** for now; revisit with the first district that declines AI. No code change.
- **Which outside AI services a district's agreement must list** (page item 22): **decided, name both** OpenAI and Google Gemini. Still needs the lawyer to place it in the agreement. No code change.
- **What a teacher in a district with no conduct form sees on the Discipline Tracker:** the choice stands as built (the opening line "Tap a violation as it happens. MathMaster saves the time.", the count alone, no "Send now", no status pill); the owner gives the final nod when the first such district arrives. Nothing changes for the current district.

The owner said yes to the two items the lead passed up (see "Extended list").

## For a successor

The lane's list is finished and pushed. Nothing is half done. What could be picked up next: the items under "Extended list", and the Discipline Tracker's opening sentence from the profile's form title, with item 10. Item 16 is decided: not now. Merge `origin/claude/district-platform-phase2` before starting anything (merge only).

Continued by a successor session (2026-12-10).

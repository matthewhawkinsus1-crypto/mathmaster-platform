# Lane: district switches

Branch `claude/lane-district-switches`, cut from `claude/district-platform-phase2`.
The small, independent items that make what a district sees and has a matter of its profile
(`docs/plans/2026-12-08-district-platform-priorities.md`, items 28, 27, 14, 19, 18, 5d, then 16).

Nothing here is deployed, nothing writes to production data, and nothing the current district sees changes.

## Done

| Item | What | Where |
| --- | --- | --- |
| 28 | A count of the places the program **decides** something by TEKS, STAAR, CCMR or TSIA, pinned per file so it may only go down: 169 places in 66 files on 2026-12-10. No code changed. | `tests/platform/texasLogicGuard.test.mjs`, `tests/platform/helpers/texasLogicScan.mjs` |
| 27 | AI assistance is a district switch, `aiAssist` (needs no slot), ON for the current district. Off: `authorAssignmentWithAI`, `repairAssignmentQuestionWithAI` and `authorHonorsAssignmentWithGemini` refuse with `failed-precondition` after checking who is calling and before anything is read, reserved or sent; the five controls that call them are not drawn. | `functions/shared/districtFeatures.mjs`, `districtFeatureGate.mjs`, `districtProfileData.mjs`; `functions/authoringFunctions.js` (one line in the shared runner), `functions/entry.js` (one line); `src/platform/district/districtLaterScreens.js` (new), `src/services/assignmentAiService.js`, `src/AssignmentIntakeBase.jsx`, `src/AssignmentQuestionEditorBase.jsx`, `src/components/teacher/LessonPreflightModal.jsx`; tests `districtLaterScreens.test.mjs` (new), `districtFeatureGate.test.mjs`, `districtProfile.test.mjs`, `newTeacherViewDistrict.test.mjs` |
| 14 | The discipline tracker's Google Form (id, entry ids, checkboxes, period answers, which checkbox each violation is) is the setting `disciplineForm` of the district's profile. The platform default is no form: the tracker then records and messages families and posts nowhere (a run reads and writes nothing; a new tap gets form state `none`; the screen offers no Send now and the principal's report does not mention a form). The current district's form is in its profile data, pinned by a test to the values the program held; what it posts is unchanged. | `functions/shared/districtProfile.mjs` (`disciplineFormProblems`), `districtProfileData.mjs`, `disciplineTracker.mjs` (no form constant, no `formOption`; `formOptionsFor`), `functions/lib/disciplineFormBatch.js`, `functions/disciplineFunctions.js`; `src/components/teacher/DisciplineTracker.jsx`, `src/platform/teacher/disciplineTrackerModel.js`; tests `disciplineTracker`, `disciplineFormBatch`, `disciplineCallables`, `disciplineTrackerScreen`, `districtProfile`, `districtRecord` |
| 19 | The student's Grades screen in a district with no gradebook read-back (`studentGradebookView` off) is MathMaster's own grades alone: no card, no "did not load" line, no gradebook's name. The server's refusal now says it is the district's switch (`details.districtFeatureOff`), and the student's gradebook service answers that as "nothing to show", the state every student screen already draws as nothing. On for the current district: its students see what they always have. | `functions/functionsCommon.js` (`requireDistrictFeature` adds the details), `src/services/districtFeatureRefusal.js` (new), `src/services/myTeamsGradesService.js`; tests `myTeamsGradesClient`, `districtFeatureGate`, `myTeamsGradeRender` |

## In progress

Item 18: Google Classroom behind the `lms` connector.

## Next

5d (Google Classroom behind the `lms` connector), 5d ("Message a family" fed from the profile), then 16 if it fits the first load.

## How to verify

```
npm run lint
npm run build && node scripts/check-first-load-budget.mjs
npm run build:firebase
npm run test:platform -- --test-shard=N/4        # N = 1..4
node scripts/functions-manifest.mjs --compare origin/main
node --test tests/platform/texasLogicGuard.test.mjs tests/platform/districtLaterScreens.test.mjs tests/platform/districtFeatureGate.test.mjs tests/platform/districtProfile.test.mjs
```

## For the lead: the first-load budget is at its ceiling before this lane adds anything

Measured on `claude/district-platform-phase2` as this lane was cut from it (commit `57734fe4`), three production builds of the same source:
teacherHome 828,703 / 828,670 / 828,686 bytes against a ceiling of 828,676 (baseline 820,484 + 8,192). `origin/main` at `2b3f604c`: 828,656.
So `node scripts/check-first-load-budget.mjs` passes or fails by a few bytes from one build to the next, before any lane's change.

Why it moves: a first-load file names the later files by their content hash, so a change to any later file shifts the gzip size of the first load by tens of bytes either way.

What this lane does about it: it adds **no bytes** to any first-load file, and shows that by comparing every first-load file of the build before and after with the hashes blanked (same files, same lengths). It has not raised the baseline. Someone has to take a few hundred bytes out of a teacher's first load (or decide the ceiling) before the check means anything again; that is not this lane's to decide.

How item 27 stays out: the switch is not in `src/platform/district/districtProfile.js` (first load). It is in `districtLaterScreens.js`, which imports nothing and is imported only by the AI service module, a file that is already fetched later. Imported by the three screens directly it became a file of its own and a teacher's first load grew by about 15 bytes (the list of later files it carries); that version was not kept.

## Left as it is, on purpose

- **The Discipline Tracker's opening sentence still says "Campus Violation Tracker form"** for a district that has a form (`src/components/teacher/DisciplineTracker.jsx`). The screen learns whether there is a form, and its name, from the server when it loads; drawing the name from that answer would change the sentence for a moment on every load for the current district. It becomes the profile's `title` when the browser carries its district (item 10). The principal's report already uses the profile's title.
- `listDisciplineIncidents` now also answers `hasDistrictForm` and `districtFormTitle`. A browser newer than the functions (a release cut off between the two) treats a missing answer as "has a form" and words the report "the district form".
- Item 14 writes nothing new for the current district. For a district with no form a new tap is stored with `form.state: "none"` instead of `"pending"`; no such district exists.
- **Item 19 asks the server once per page load** in a district without the student gradebook view (one refused call, before anything is read), because a student's first load carries no copy of the switches and has no room for one. When the browser carries its district (item 10) the question is answered without a call.

## Needs the owner

- **Wording for a district that declines AI assistance.** With `aiAssist` off the controls that say "… with MathMaster AI" and "Build Assignment in MathMaster" are gone, and the ones that copy a request for the teacher to paste into an AI tool of their own stay ("Copy Complete AI Build Request", "Copy AI Repair Request", "Repair with AI"). Recommendation: keep them for now (MathMaster sends nothing anywhere), and decide with the first district that declines whether those words should go too. Nothing changes for the current district either way.
- **What a teacher in a district with no conduct form sees on the Discipline Tracker.** Chosen: the opening line is "Tap a violation as it happens. MathMaster saves the time.", the day's line is the count of violations alone, there is no "Send now", and a tap shows no status pill. Recommendation: keep; reword with the first such district. Nothing changes for the current district.
- **Which outside AI services a district's privacy agreement must list.** Today: OpenAI (lesson build and question repair) and Google Gemini (Honors-depth repair). Recommendation: name both in the agreement template; the switch turns both off together.

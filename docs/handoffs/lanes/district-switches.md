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

## In progress

Item 14: the discipline tracker's Google Form into the district profile.

## Next

19 (student Grades screen without the gradebook card), 18 (Google Classroom behind the `lms` connector), 5d ("Message a family" fed from the profile), then 16 if it fits the first load.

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

## Needs the owner

- **Wording for a district that declines AI assistance.** With `aiAssist` off the controls that say "… with MathMaster AI" and "Build Assignment in MathMaster" are gone, and the ones that copy a request for the teacher to paste into an AI tool of their own stay ("Copy Complete AI Build Request", "Copy AI Repair Request", "Repair with AI"). Recommendation: keep them for now (MathMaster sends nothing anywhere), and decide with the first district that declines whether those words should go too. Nothing changes for the current district either way.
- **Which outside AI services a district's privacy agreement must list.** Today: OpenAI (lesson build and question repair) and Google Gemini (Honors-depth repair). Recommendation: name both in the agreement template; the switch turns both off together.

# The two-district rehearsal lane's notes on its boxes

## The demo school: the balance board's work history (5 hunks, each (c))

`src/StepByStepAlgebraCore.jsx` (4) and the new `src/platform/algebra/committedWorkSteps.js` (1).

The board's description of a committed step ("Subtracted 7 from both sides", words around classroom-notation math) and the entry it keeps in its draft history move unchanged out of the component into `committedWorkSteps.js`, which the board imports. Nothing the board does or saves changes: the same words, the same entry, the same 80-entry cap, the same skip of a step with no complete equation after it. The move lets the demo school's seed (`tests/browser/teacherWorkflow/demoSchoolSeed.js`, `&demo=1` only) write its students' histories through the board's own functions, so the Response Inspector shows exactly what the board would have saved.

No behaviour change, pinned by: `tests/platform/committedWorkSteps.test.mjs` (the wording for each operation, the entry, the cap, the skip, and what the inspector reads back; each broken on purpose and red), the 73 test files that exercise the board (unchanged, passing), and `tests/browser/teacherWorkflow/demoSchoolJourneys.mjs` (a student's solve on the board, then the teacher's view of its steps).

## The platform's address: decision 66 (20 hunks, each (a))

At `db5de2a20` (the spine `515a4b949`, then this lane's phase 2 of the platform's address). 20 new hunks, every one (a) under decision 66, the owner's, 2026-12-12 13:52 UTC: "same Firebase project, no new project. Over the break make app.mathmasterlearning.org the main address, point Google sign-in at it, have the server write new links to it, republish the extensions, and keep the old address working." Nobody sees any of it until the owner releases it, following `docs/plans/2026-12-12-platform-address.md` ("Phase 2: the owner's checklist").

| Files | Box | Evidence | What |
| --- | --- | --- | --- |
| `functions/lib/config.js` (5) | a | decision 66; `serverWrittenLinksOnNewOrigin.test.mjs`, `classroomCanonicalLaunchUrl.test.mjs` | `CANONICAL_STUDENT_APP_BASE_URL` is `https://app.mathmasterlearning.org`; `readFunctionsBaseUrl()` (new) gives it in production whatever `FUNCTIONS_BASE_URL` says |
| `functions/classroomFunctions.js` (7), `functions/classroomSectionEntry.js` (2), `functions/classroomSectionForceEntry.js` (2) | a | decision 66; `serverWrittenLinksOnNewOrigin.test.mjs` | a Classroom post's launch link is built on `readFunctionsBaseUrl()`; the diagnostics report a stale `FUNCTIONS_BASE_URL` instead of a missing one |
| `functions/.env.example`, `functions/env.mathmaster-aleks.example` | a | decision 66; `classroomCanonicalLaunchUrl.test.mjs` | the deploy templates name the new address for the app, the launch links and the OAuth return |
| `src/firebaseApp.js` | a | decision 66; `oldAddressRedirect.test.mjs` | `authDomain` `app.mathmasterlearning.org` (the owner's console steps B1 and B2 come first) |
| `src/platform/runtime/buildFreshness.js` | a | decision 66; `oldAddressRedirect.test.mjs`, `buildFreshness.test.mjs` | `CANONICAL_ORIGIN` is the new address |

This change stays on this lane, off the spine and off `main`, until the owner says his BEFORE steps are done (`docs/plans/2026-12-12-platform-address.md`, "Phase 2: the owner's checklist").

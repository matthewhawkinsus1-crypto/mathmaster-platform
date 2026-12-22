# STAAR words: patches, and what is left for the integrator

Not legal advice.

## The patches

| Patch | Base | Tree after | sha256 |
|---|---|---|---|
| `STAAR-WORDS-product-main.patch` (needs the owner's yes) | `main` `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` | `a0d166f86887f112884c2b6b312be1b5d7fc5a00` | `a9cb500749f57b2ae0ed684d1ed1de5d4937f16a1f2ae56c0911387fe0eaf79d` |
| `STAAR-WORDS-pages-main.patch` | `main` `32a5b9bb4` | `0e09dae184bd92ea32afc49f44beaa8960a7f60c` | `180e3e41206e7d383365f16046d34578abb4ae8589015b3e5d7d94e1ebe10bb9` |
| `STAAR-WORDS-pages-spine.patch` | `claude/district-platform-phase2` `4cf7b6329` | `5d3122e723f352b4a86a570ac3fa79b08fbca2d5` | `7e6ca3405d6fe153b629eb681e61a8be2564cbdbe2dd9528405c41d1352886b9` |

- The third patch exists because three of the pages (legal research 6, the lawyer packet, the grades 6 to 8 plan) are not on `main`.
- All three pass `git apply --check` on the spine at `4cf7b6329` (it moved during this work).
- The `main` pages patch carries one line of context (`-U1`), to keep an internal district id on a nearby line out of it.
- The product patch touches `functions/shared/texasStandards.mjs` (two notes). A release will therefore pick the functions that import it. Drop that file's part if that is not wanted.

## Checks

Product patch, on the tree above:

- Full platform suite (`npm run test:platform`): 22,101 tests, **22,098 pass, 1 fail, 2 skipped**.
- The one failure was `testsAffected.test.mjs` ("a real sample was checked (0)"): this clone was shallow. It failed the same way on untouched `main`. With full history that file passes 5 of 5, on `main` and with the patch. The whole suite was not run a second time.
- Lint: no errors. Build: passes. First-load budget: within baseline. Switch ledger: 7 hunks, 5 (a), 2 (c), none unexplained.
- Box (a) normally cites a decision number. There is none yet; the owner's yes is pending.

Pages patches: `writingStandard`, `demoSchoolSeed`, `siteClaimsStandards` and `switchLedger` tests, run with both page patches on the spine at `4cf7b6329`: 31 of 31 pass. Lint, build and budget were not run for them (Markdown only).

## Demo words to change (nothing changed here)

| Where | Now | Proposed |
|---|---|---|
| `tests/browser/teacherWorkflow/demoSchool.js:105` (spine at `4cf7b6329`; it was :94) | Linear Equations and Functions — STAAR Review | Linear Equations and Functions — Review |
| `tests/browser/teacherWorkflow/demoSchoolJourneys.mjs:262` (spine, step name) | Shot 3: the STAAR review in STAAR mode | Shot 3: the review on the test-style screen |
| `demoSchoolJourneys.mjs:264` (spine, looks for the title) | …— STAAR Review | …— Review (same change, or the check fails) |
| `docs/plans/2026-12-12-demo-school.md:66` (quoted title) | …— STAAR Review | …— Review (with `demoSchool.js`; the pages patch leaves the quote until then) |
| `scripts/demo-video/shots.mjs:381` (`claude/demo-video-clips` `75b094b2c`) | …— STAAR Review | …— Review |
| `demo-video/clips/shot3-student-staar-take1.mp4` | shot3-student-staar-take1 | shot3-student-test-screen-take1 |
| `…-take2.mp4` | shot3-student-staar-take2 | shot3-student-test-screen-take2 |
| `…-take3.mp4` | shot3-student-staar-take3 | shot3-student-test-screen-take3 |
| `scripts/demo-video/describe.mjs:20` | student (STAAR screen) … the STAAR review … STAAR mode: the STAAR test screen | student (test-style screen) … the review … the test-style screen |
| `demo-video/README.md:25-27` | the same words | run `describe.mjs` again, or edit to match |

I did not watch the clips. If the lesson title or "STAAR" shows on screen, renaming the files is not enough: record Shot 3 again or cut it.

## Code note, not a fix: class rewards

`functions/shared/classRewardCatalog.mjs:137` refuses a reward that says "staar", "eoc" or "dol". It lets "SST" through.

- A fix adds `\bsst\b` and `\bstudent\s+success\s+tool\b` to that line's pattern, and keeps "staar".
- The Spanish list below it (examen, cuestionario, prueba) needs no change for the English name. What Spanish name the state will use: not checked.
- Add a test case for each. It changes what a teacher may save, so it needs a code lane, a ledger box and the owner's yes.
- "SST" can also mean a student support team at a school. A reward naming one is unlikely.

## Not checked

- I did not run the app or take screenshots of the changed screen.
- I did not re-research any source. Quotes are the research lane's (`claude/lane-texas-adoption-research` at `d8ef9b021`), read by it on 22 December 2026.
- The public website's text is not in this repository. Someone must check the live pages for "STAAR".
- The writing standard test measures lesson and question-bank text, not Markdown pages. It passes, and it says nothing about these pages' wording.
- The alignment summary's counts (10 December) were not recounted.
- The goal-setting and recommendations design notes on the spine still use current T-TESS names. The research list asks for a check against both rubrics, which is not a wording change.
- SST's screen, reference sheet and calculator policy: NOT VERIFIED.

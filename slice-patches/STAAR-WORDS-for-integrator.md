# STAAR words: patches, and what is left for the integrator

Not legal advice.

## The patches

| Patch | Base | Tree after | sha256 |
|---|---|---|---|
| `STAAR-WORDS-product-main.patch` (wording approved, Q353; merge not yet asked) | `main` `498674247c569b94e9da6727ccc016f237c7aba6` | `82ba9e7a64aa98597d78213f8715cb356ea935a3` | `db513b90dab279dd8796b32b6e0859f51357105a0a86512b9b3b8b7468fea45d` |
| `STAAR-WORDS-pages-main.patch` | `main` `32a5b9bb4` | `0e09dae184bd92ea32afc49f44beaa8960a7f60c` | `180e3e41206e7d383365f16046d34578abb4ae8589015b3e5d7d94e1ebe10bb9` |
| `STAAR-WORDS-pages-spine.patch` | `claude/district-platform-phase2` `4cf7b6329` | `5d3122e723f352b4a86a570ac3fa79b08fbca2d5` | `7e6ca3405d6fe153b629eb681e61a8be2564cbdbe2dd9528405c41d1352886b9` |

- The third patch exists because three of the pages (legal research 6, the lawyer packet, the grades 6 to 8 plan) are not on `main`.
- The two pages patches pass `git apply --check` on the spine at `4cf7b6329`. The product patch was recut on the newer `main` and was not checked against the spine. It replaces `a9cb500749f5`.
- The `main` pages patch carries one line of context (`-U1`), to keep an internal district id on a nearby line out of it.
- The product patch touches `functions/shared/texasStandards.mjs` (two notes). A release will therefore pick the functions that import it. Drop that file's part if that is not wanted.

## Checks

Product patch, on the tree above (recut 24 December 2026):

- Full platform suite (`npm run test:platform`), full history: 22,549 tests, **22,547 pass, 0 fail, 2 skipped**.
- Lint: no errors. Build: passes. First-load budget: within baseline. Switch ledger: 7 hunks, 5 (a, Q353), 2 (c), none unexplained.
- `main` had wrapped the Algebra I line in the new teacher view's condition. The condition is kept; only the words change.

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

## #971 joined onto the firm base (24 December 2026)

- Patch: `STAAR-WORDS-join-firm.patch`, sha256 `142b3d43e71fe508e881fa81ae09feb6abbe588fb8eb6c9fc75721d40396241d`.
- Base: `0ebb7031917e` (tree `62ee00308b54`). Tree after: `4d06c4e7245457784c20756a0ef3109626d8e094`.
- Steps: check out `0ebb7031917e`, then `git apply --index slice-patches/STAAR-WORDS-join-firm.patch`. Or merge #971's head `c76a2a7cc` and keep both sides' entries in the two `docs/plans/switch-ledger/src/` records that conflict (`TexasStandardsDashboard.jsx.json`, `platform/contract/authoringContract.js.json`).
- Full suite: 23,271 tests, 23,269 pass, 0 fail, 2 skipped. Lint, build, first-load budget pass. Ledger with `--base 0ebb7031917e`: 7 hunks, none unexplained.
- The app lines are the same as #971's; only the two records are joined.

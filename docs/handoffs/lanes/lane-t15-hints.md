# Track 15: hints for every course

**Base:** `ad2e1ba374aa` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` on 30 December. Nothing a student sees has changed. The two Algebra I patches are READY, owner-gated and not applied.

Guide: [the one-page writer's guide](../../plans/2026-12-30-hints-writers-guide.md). Check: `slice-patches/lane-t15-hints/check-hints.mjs`.

## Cut: Algebra I

| Patch, in `slice-patches/lane-t15-hints/` | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `1-HINTS-ALGEBRA-1-PATH` | `bc56231b8c168c4c71de23040fe6be8eeb07c3785cc3821ae3daefa9c73baeb2` | `e0e6a530627c` | `d76c2e9a4910` | **READY**, owner-gated |
| `2-HINTS-ALGEBRA-1-LESSON-3` | `299b1f388243df56eee33c74f166d73d6b4f1dae022cfc5c159fe31dd8aca2ea` | `d76c2e9a4910` | `a03d0ee31f2b` | **READY**, owner-gated |

**The whole course was read, not a sample.** The first check flagged 37 of the 245 families, and all 37 have a new hint. I then read the other 208 by hand, every version: 48 (23%) needed one. The auditor read all of them: 42 of the 48 were rightly changed, and 6 could have stayed. It also found 4 poor hints that I had passed. So about 46 of the 208 needed a new hint. Most gave the answer, or the reason a box asks for, in words.

So "nothing to look at" does not mean a course is fine. Algebra II and the 166 SAT families with three tries need the same full reading.

## What the count shows

**Grades 6 to 8 are the courses still waiting.** On this base 647 of their 693 questions share a general sentence. Own hints for 649 are written and waiting in `HINTS-GRADES-6-TO-8` on `claude/lane-content-fixes`; audit eight has read them, 15 are to be reworded, and they need a last cut and the owner's yes. The other courses had theirs in December.

My Math Path question families, every version, 30 draws each. One family can be in more than one column.

| Course | Families | No hint | General sentence | Shared by 2 or 3 | Too long | Flagged: may hold its answer | Nothing to look at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Grade 6 | 241 | 0 | 220 | 3 | 1 | 2 | 15 |
| Grade 7 | 218 | 0 | 210 | 2 | 0 | 0 | 6 |
| Grade 8 | 234 | 0 | 217 | 4 | 0 | 2 | 11 |
| Algebra I | 245 | 0 | 0 | 0 | 24 | 26 | 200 |
| Algebra II | 240 | 0 | 0 | 0 | 44 | 30 | 168 |
| ACT | 136 | 0 | 0 | 2 | 0 | 0 | 134 |
| SAT | 664 | 0 | 0 | 21 | 26 | 5 | 615 |
| TSIA2 | 200 | 0 | 0 | 0 | 14 | 3 | 183 |
| ASVAB | 1,176 | 0 | 4 | 43 | 3 | 13 | 1,113 |

The check also reads the points and values a graph asks for since the audit, which added 10 flags in Algebra I and 2 in Algebra II.

A flag is not a proven leak: "undo the 6" is flagged when 6 is also the answer. "Nothing to look at" means the program found nothing. Nobody has judged there whether the hint is a good one.

Lesson files, in the parts that offer hints (warm-up, classwork and practice, and 19 Algebra II questions in review sections):

| Course | Questions | Written by the author | Built by the platform from the question's numbers | General only |
| --- | --- | --- | --- | --- |
| Algebra I | 761 | 729 | 26 | 6 |
| Algebra II Honors and Algebra II | 576 | 465 | 108 | 3 |
| Thanksgiving packets | 197 | 197 | 0 | 0 |

The repository has no lesson files for grades 6 to 8. These are the files here, not what teachers have imported.

## The split

| Lane | Work | Files it alone writes |
| --- | --- | --- |
| Algebra I (this lane) | done: 88 families, 6 lesson questions | `drafts/algebra1.json`, `drafts/fidelity-v2/algebra1/`, both `algebra1_pathQuestionBank_seed.json`, `teacher-import-jsons/algebra1-module2-topic2/`, a new test `pathHintsAlgebra1.test.mjs` |
| Algebra II (open: `claude/lane-t15-hints-algebra-2`) | 72 families flagged, then read the other 168; 3 lesson questions | `drafts/algebra2.json`, `drafts/fidelity-v2/algebra2/`, both `algebra2_pathQuestionBank_seed.json`, `teacher-import-jsons/algebra2-honors-module1/`, a new test `pathHintsAlgebra2.test.mjs` |
| Exams, one lane, last | 131 families. First the 14 flagged SAT families that allow three tries. The other 117 allow one try, so My Math Path never shows their hint; it can show in an assignment | the drafts and both bank copies of those four, a new test `pathHintsExams.test.mjs` |
| Grades 6 to 8 | no new lane; the content fixes lane makes its last cut | its own |

**Built files: no lane's patch carries them.** One script, `rebuild.mjs`, writes them on any base (the guide, "What a patch leaves out"). Patch 1 was cut again to match. Its hints and tests did not change.

**Order.** PR-11 and PR-12 on `claude/lane-content-fixes` change the Algebra banks too. **Corrected:** this page said no family is changed by both. That was true of an earlier cut. PR-12 adds a version to eight families of the final one, and patch 1 clashes there in one place. The README beside the patches gives the way round it, tried and passing.

## The audit's first word: TAKE WITH CHANGES, four (page `77cfc1e19`)

All four are made. **The Algebra II auditor then read this cut and says TAKE, nothing owed** (`docs/handoffs/lanes/audit-t15b.md` on `claude/lane-audit-t15b`); the first auditor's session did not start again.

1. **Nine hints** reworded as it suggested, and the two it called "worth a look".
2. **Eight red tests from patch 1.** Records of a version or a fingerprint. For the five fingerprints, putting the old hint and version back gives the old fingerprint, so nothing else moved. The rest name versions.
3. **The graph-choice fallback** is asserted directly again. Removing it from the code turns `hintsThatFit` red.
4. **`rebuild.mjs`** was mended four more times on the second auditor's plants. Version `492bff62d9db` is TRUSTED: its 28 plants all stop it, and the test here passes, 29 of 29.

## Run and not run

Run on both patches together, with the rebuilt files:

- The new test `pathHintsAlgebra1.test.mjs`, 6 of 6. It was red on the base before the hints changed. Of 11 breaks, 10 turn it red. The other removes one of two readers that overlap, and the second still finds the answer.
- `hintsThatFit.test.mjs`, 11 of 11. Three of its counts moved, because six questions now have hints; putting the answer in a lesson hint turns its new test red.
- `assignmentKeyExposureReport.test.mjs`: the first cut of patch 2 left one count red (questions with hints, up by three). The recut has the new count.
- The switch ledger, in one step from the base: 0.
- `rebuild.mjs`: on the base, on the base with PR-10 to PR-12, and against ten planted faults, each of which stops it.
- The writing check, and lint on the changed tests.
- In the banks and drafts, only `supportHints` and `familyVersion` differ from the base.

**The whole unit suite, on this cut:** 25,572 tests, 25,570 pass, 0 fail, 2 skipped (they need a Firestore emulator).

**A signed-in student, a second miss,** on the sealed rig ("proved"), at 1366 and 390: the bank was loaded with the app's own administrator function (`refreshBuiltInCoursePathBank`, not the release's publish button), a made-up student signed in and opened My Math Path, and the server chose the question, `A_3A_v2_error-reciprocal-slope` at its new version. First miss: no hint in the reply or on the screen. Second miss: the reply holds the new hint, word for word, and the student opens it from its button. Nothing too wide, no page error. The scripts are `walk-*.mjs`.

**Also green on this cut** (base, both patches and the rebuilt files; tree without the rebuilt files `a03d0ee31f2b`, release `course-path-v2-b3b1a7830fef5de7`):

- CI's `audits-and-builds` job (tool tests, audits, both builds, lint) and `certify-candidate` (Algebra I certification).
- First load, sign-in / student Home / teacher Home: 138,273 / 663,035 / 789,202 bytes gzip, change 0 / 0 / 0.
- Browser, on the rig's CI runner, no alarm: six jobs, 54 commands, all pass. `student-runtime`, `student-runtime-2`, `pass3-student-screens-2`, `honors-ccmr`, `student-teaching`, `every-question-renders`.
- Emulator suites, all pass: `path-release` 4, `path-choice-report` 5, `my-path-journey` 54, `live-challenge-launch` 11, `callable-boundaries` 168, `callable-isolation` 5. `path-release` first ended with 1, because a leftover run of mine held its port; alone it passes.

**NOT RUN.** The planner lists these too. Reason: only hints and versions move, and the planner picks them because the release identity file is in `src/`. Of the four `firestore-certifications` jobs, only the five suites above were run.

- **full-platform-suite:** `live-challenge-finish`, `firestore-certifications-rules`, `firestore-certifications-isolation`, `firestore-certifications-districts`, `firestore-certifications-classes`, `real-rules-browser`
- **accessibility-certification:** `browser-accessibility-ratchet`, `browser-accessibility-contrast-and-targets`, `browser-accessibility-contrast-dark`, `browser-accessibility-keyboard-and-names`, `browser-large-text`, `browser-teacher-large-text`, `browser-teacher-a11y-sweep`, `browser-focus-not-obscured`, `browser-keyboard-sweep`, `browser-accessibility-math-tools-lab`, `browser-accessibility-math-tools-lab-contrast`, `browser-accessibility-math-tools-lab-contrast-dark`, `browser-accessibility-new-teacher-view`
- **answer-acceptance-audit:** `answer-acceptance`
- **interactive-capability-certification:** `certify`
- **live-challenge-option-b:** `browser`
- **student-pass3-emulator-journeys:** `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle`, `pass3-live-challenge-shell`, `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line`
- **student-runtime-browser-gates:** `student-runtime-3`, `student-runtime-4`, `pass3-student-screens`, `pass3-secure-screens`, `radical-step-algebra`, `radical-workshop`, `response-formats`
- **student-teacher-journeys:** `accommodation-review`, `teacher`, `teacher-case-review`, `teacher-drafts`, `question-editor`, `teams-family-emails`, `district-id`, `radical-server-grading`, `submit-and-finish`, `private-controls`, `restored-draft-focus`, `step-algebra-operand`, `polish-screens`, `polish-screens-2`, `app-urls`, `student`, `student-replays`, `student-representations`, `student-grade-journeys`, `pass3-student-journeys`, `pass3-student-journeys-2`, `teacher-new-view`
- **theme-certification:** `browser-readability`, `forced-colours`, `forced-colours-lab`

## Outside the track: the distribution question

`slice-patches/path-distribution-two-terms/`, sha256 `e5579611d9c7`, on top of the two patches, tree `a03d0ee31f2b` to `dc46d0947a52`. TAKE from the Algebra II auditor, owner-gated (H6). Its checks are done: whole suite 25,576 tests, 25,574 pass, none fail, two skipped; `audits-and-builds` pass; first load change 0 / 0 / -2 bytes. The auditor ran the Algebra I certification on it: 61 of 61 tests, 0 findings, and says TAKE with nothing owed. Not run on it: any browser job, any emulator suite (it changes only the numbers one question draws).

## On main `4c57c407a3e5`

Both Algebra I patches apply as they are. `rebuild.mjs` gives release `course-path-v2-7aa7e327a2e8a0b3` and a ledger at 0. The 40 test files near the bank, the release and the ledger: 419 of 419 pass. Not run there: the whole suite, the builds, the certification, any browser or emulator job. The Algebra II lane is joining the three hint lanes on this commit.

The lanes lead ruled that the distribution patch needs no browser job and no emulator suite.

## Questions for the owner

1. (H1, posted) May the finished grade 6 to 8 hints go in, once their last cut has passed its audit? Recommendation: yes.
2. (H2, posted) May the new Algebra I hints go in? Their audit has passed. Recommendation: yes.

# Classroom faults slices (lane `claude/lane-classroom-faults`)

Plan: `docs/plans/2026-12-18-five-classroom-faults.md`. Each patch is
`git format-patch --stdout` of its slice; apply with `git am`, in order.

CF1 is pull request #822 (dc09a71eec1b1c695a82ead62cbc43406066e3ba; audit two:
TAKE, nothing owed). CF2–CF4 are re-cut, stacked, on the base the lead named:

CF2 is merged as #823: main a53a3ab0 has CF2's tree, so CF3 and CF4 sit on
main unchanged.

**Base**: main 3873c6ac0c605fdcc597789d7f782921204eba4b, then `--no-ff` merges
of #821 (d5c99c5467406a2b8542ffde83fce8a9545bc6db) and #822 (dc09a71e), made
here as 4baac98d482d8d8ab5a0c847c2dbc736bf92e68c, **tree
4807bc9dca801937c2444210b62c33df4a50e2a9** (the lead's expected tree; checked). Main is now 3a99478de11e3172e45e239c7159c1fd93d65752
with this same tree, so the slices' trees stand on main as they are.

| Slice | Patch | On | Head | Tree | Commits |
| --- | --- | --- | --- | --- | --- |
| CF2 | `CF2-startup-stages.patch` | base 4baac98d | 12418e41394eea7acc0be915f538325373200b83 | 6a702bffd09e3467b9b026489d184688c5079313 | 2 |
| CF3 | `CF3-week-topics.patch` | CF2 12418e41 | e240b99b47259c2caecaa5082196b8ccfd8a598a | 9cdfd72d662bb17a80ace913e3d52b00659dedd0 | 3 |
| CF4 | `CF4-look-alike-fold.patch` | CF3 e240b99b | c808aed9ff76f84639f19070ad4ac98ad0a829f4 | a4c6d0176359d46e20b15a0bd3ee9c86bdd7d81b | 2 |
| CF5 | `CF5-fold-limits.patch` | main 6371bbbf | b0caf3357989d6ee6bb0d11c367bc6a2ee2c9419 | 49e11a45ee95fe518c28799cc92931ac0d56a7d5 | 3 |

Each slice is one code commit and one switch-ledger commit (CF3 has a third,
fixing the notes' hunk count); the shared notes
file keeps every slice's section.

## Gates on each tree

Passed: `npm run lint`, `npm run ledger:switches`, `npm run build`, `npm run
check:first-load`, `node scripts/functions-manifest.mjs --compare 4baac98d`
(268 functions, every definition identical). On CF3 and CF4, also every command
of CI's "Tool tests, audits, builds and lint" job (21, read from
`.github/workflows/full-platform-suite.yml`: tool tests, release checks,
`audit:*`, `validate:*`, build, first-load report, `build:firebase`, lint): all
exit 0 (`cf3-ci-tool-job.output.txt`, `cf4-ci-tool-job.output.txt` beside the
plan). The ledger also prints 329 "merge
base's" entries; the base prints the same 329 on its own.

First load, gzip bytes, each slice against the one below it (signIn /
studentHome / teacherHome):

- CF2 against the base: +48 / +95 / +88 (builds vary by about 2 bytes). The owner
  accepted up to 0.1 KB. Only the recorder is on the first load; the first cut
  was about +0.5 KB.
- CF3 against CF2: +1 / −38 / −1,170. The topic resolver and the teacher's
  style load when a post is made (teacherKit `loadClassroomTopicNaming`), so
  teacher Home lost the topic-style chunk; the first CF3 cut (ea597480) was
  −1 / −4 / +189.
- CF5 against CF4: −79 / −123 / −140, chunk regrouping only (the fold is
  still not in the build).
- CF4 against CF3: −6 / +29 / +33, from Rollup regrouping chunks (the
  answerEquivalence chunk itself +7); the fold is not in the build while its
  switch is off.

CF2 browser probe on the production build (`vite preview`):
`docs/plans/2026-12-18-five-classroom-faults/cf2StartupProbe.cjs.txt` and its
`.output.txt`. A signed-out start stored "page … auth:signed-out …"; a reload
moved it to `mm:startup-stages-before`; no request carried a stage; with
localStorage blocked, the sign-in page still renders.

Whole `npm run test:platform`:

- CF2: passed, 21,376 tests, 0 failed, 3 skipped (a commit missing from this
  clone, two emulator-only tests). Audit two: TAKE, nothing owed (row 0bac38c7c).
- CF3: the first cut (ea597480) passed, 21,381 tests, and audit two took it
  (row 9d31bbe92); the lead held it for teacher Home's bytes. The re-cut
  (above) passed: 21,381 tests, 0 failed, the same 3 skipped. Audit two: TAKE,
  nothing owed (row 67e993798).
- CF4: the first cut (4aec384a) passed, 21,385 tests; audit two holds it. The
  re-cut (above) passed: 21,385 tests, 0 failed, the same 3 skipped. Audit two:
  TAKE, nothing owed (row 663e4fc80). Sweep: 587 files, 51,726 key strings, 153 touched by the fold,
  0 change verdict with it on.

On the earlier cut (main 33782fbd), CF1 and CF2 passed whole; CF3 had reached
17,409 tests with none failed when it was stopped for the re-cut.

CF5 (the lead, 2026-12-19): CF4's two known limits, still behind the off
switch. Nested font groups are unwrapped to their balancing brace (an
unclosed one is left as typed); the fold's order after asEditorSpelling is
pinned by grading every row, a grid and every touched authored key in both
orders. Sweep with the switch on: 590 files, 51,730 key strings, 153 cases
the fold changes, none flips, in either order. Whole suite: 21,386 tests,
21,383 pass, 0 fail, 3 skipped (the environment skips). All 21 CI tool-job
commands exit 0 (cf5-ci-tool-job.output.txt).

## check-typeset-frames (CI flake on main 3a99478d, not a slice)

`check-typeset-frames.patch`: base main a53a3ab0, head
bb0107045c1bd0658726a78af33a6f4ac74279e0, tree
59f416c830726e4d92d10e12fe4b324807509ce5, 1 commit, test only
(tests/browser/afterLastMiss.mjs). The CI failure was phone products,
"n - 11" blank. It was not reproduced in 100 local focused runs on de17c86d
and a53a3ab0 (rates 1, 4 and 12; 0 blank). In ~400 CI runs since 2026-12-02
this check failed only that once, and CF1/CF2 touch no math-span code. The
fix keeps the assertion and gives each formula 3 s AND 90 drawn frames on
screen. A blank's state (waitedMs, frames, renderCalls) is now read when its
own wait ends: the old read came after later formulas scrolled it away, so
"onScreen:false" was misleading. Whole step with the fix: 328 ok, 0 fail
(rate 1 twice, rate 4 once).

check-typeset-frames: audit two TAKE, nothing owed (2026-12-19). They passed the
whole step 328/328 twice under a load of 15, and their whole suite (21,376 tests)
had 0 failures. Removing the wait goes red (8 blank).

CF5 re-cut (2026-12-19) on main 6371bbbf (tree c1b6c6a2), after #829 and #831
merged. Three commits: the fold change (as 75f9dcb6), audit two's two tests
(\mathrm and \text kept as written; the 64-group limit named, failing safe,
and out of reach of any graded answer, since anything over 240 characters is
refused), and the ledger: four CF5-only hunks, box b, with CF4's entries as
merged. answerEquivalence.mjs, lookAlikeFold.test.mjs and its helper are byte-identical
to the earlier CF5 head plus the tests. Gate:
- Whole suite: 21,394 tests, 21,391 pass, 0 fail, 3 skipped.
- All 21 CI tool-job commands exit 0.
- Ledger clean.
- Bytes vs main (both plain builds): +1 / −22 / −35, chunk-hash noise. The fold is not in the build.

## check-typeset-inview (the phone blank on #834)

`check-typeset-inview.patch`: one commit on #834's head bf758ae5. Head
f0113d30869ba33d4d73b438faf783886cc39a14, tree
65102db7acc58664a6e45e413e024859fcc1a3a1. Test only (tests/browser/afterLastMiss.mjs).

#834 went red on phone matrices: `\frac{65}{4}`, 0x0, "onScreen" true,
3,000 ms, 181 frames, 0 render calls. Cause: the formula was clipped out of
sight, not left blank in sight.
- The test page mounts QuestionEngine without the assignment shell, so on its
  phone the question's work area is a 16px slot.
- The phone focus keeper (mobileFocusViewport.js:234) still nudges that slot
  ~26px after the solution opens, keeping the focused button in view.
- A nudge that lands after a formula is centred carries it out of the slot.
  It is inside the screen but clipped, so no IntersectionObserver reports it
  and nothing renders it, correctly.
- One 26px nudge replays the CI signature exactly (3 of 3).
- In the real app the shell gives the question a full screen, and a formula
  renders when it comes into view.

The fix waits on the browser's own in-view signal (an IntersectionObserver,
through every clipping box). Only time and frames in view count, a formula
carried out of view is brought back, and on the phone the first formula is
always nudged out once. The assertion is unchanged.

Evidence:
- Whole step: 328 ok at rate 1, and twice at 4x throttle under suite load.
- Mutations: without bring-back, phone goes red with the CI signature
  (inView false, msInView 0). With render() a no-op, it goes red everywhere
  (inView true, ~3,000 ms and 181 frames in view).
- 160 natural focused runs: 0 blank.
- Whole suite 21,383 tests, 0 fail. All 21 CI tool-job commands exit 0.
  Ledger clean. First load unchanged (test only).

## ITA-secure-test-item-analysis.patch

Secure Test item analysis behind `recommendations` (off). Re-cut on main
51c80e80: the five ITA commits and one follow-up (sessions read a class at a
time in pages; a class past 2,000 is "too many to count", never cut short).
Head 9c973328, tree e3b0e12c.
sha256 1c0da27138670a7f446cd2f77e8ae5b64f0fe92ee45a0367a8dd22b8e86ea4da.
`git am` on 51c80e80 gives the same tree.

Gates on 9c973328:
- test:platform: 21,528 tests, 0 fail.
- All 21 CI tool-job commands exit 0.
- Ledger exit 0 on the committed head (13 b, 4 c).
- First load against 51c80e80 (gzip, hashes masked): identical apart from the
  build stamp.

Audit two: TAKE on 9c973328, nothing owed.

## FZ841-trailing-backslash.patch

Issue #841, the grader fuzz padding finding. Two commits on main 51c80e80:
head 06b08b6a, tree e4b44ca9.
sha256 a4e3cd39944547cc42233b4cf359282c76deff660f8521870198b5abe3ecf4c8.

The finding is old (it reproduces on live 33782fbd). The typed-entry guard
now drops a backslash with nothing after it, as it already dropped `\ `.
Gates:
- Pinned test, red without the fix.
- Fuzz on seed 2026-12-19, 30,000 cases per target: 1 finding before, 0
  after, the 53 reports identical.
- 235 targeted grader tests pass; answer-acceptance audit passes.
- Ledger exit 0 (1 hunk, box d).
- Full test:platform: 21,510 tests, 0 fail.

## FZ841-trailing-backslash-on-fb879ab8.patch

The #841 fix re-cut on main fb879ab89. The audited patch's ledger-notes commit
conflicted there; both sections were kept. Head ae1cea46, tree ca8526bd.
sha256 0345ccc82b7c3b63d588309c120894bb631e7e0b5809d8c86cd31b04996cc46e.
Checks run: ledger exit 0, typedEntryGuard + switchLedger tests 28/28, fuzz
replay 0 findings. The full suite and the audit were not rerun on this re-cut.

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
| CF5 | `CF5-fold-limits.patch` | CF4 c808aed9 | 75f9dcb6693939d04c302093b7afe1821acc6f69 | 727dada2180fe3db6dcb18ad2013def9068f202d | 2 |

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

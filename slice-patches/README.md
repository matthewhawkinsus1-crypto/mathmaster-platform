# Classroom faults slices (lane `claude/lane-classroom-faults`)

Plan: `docs/plans/2026-12-18-five-classroom-faults.md`. Each patch is
`git format-patch --stdout` of its slice; apply with `git am`, in order.

CF1 is pull request #822 (dc09a71eec1b1c695a82ead62cbc43406066e3ba; audit two:
TAKE, nothing owed). CF2–CF4 are re-cut, stacked, on the base the lead named:

**Base**: main 3873c6ac0c605fdcc597789d7f782921204eba4b, then `--no-ff` merges
of #821 (d5c99c5467406a2b8542ffde83fce8a9545bc6db) and #822 (dc09a71e), made
here as 4baac98d482d8d8ab5a0c847c2dbc736bf92e68c, **tree
4807bc9dca801937c2444210b62c33df4a50e2a9** (the lead's expected tree; checked). Main is now 3a99478de11e3172e45e239c7159c1fd93d65752
with this same tree, so the slices' trees stand on main as they are.

| Slice | Patch | On | Head | Tree | Commits |
| --- | --- | --- | --- | --- | --- |
| CF2 | `CF2-startup-stages.patch` | base 4baac98d | 12418e41394eea7acc0be915f538325373200b83 | 6a702bffd09e3467b9b026489d184688c5079313 | 2 |
| CF3 | `CF3-week-topics.patch` | CF2 12418e41 | ea597480c529d600f9f9be1edb16cb73a2b2235d | 1b40ea46e931e34262b324487956b96863988b69 | 2 |
| CF4 | `CF4-look-alike-fold.patch` | CF3 ea597480 | 4aec384a35cd988446cd872240fcc36bce3b3563 | 391d6ae88af738cf19a22507a51381155311acc5 | 2 |

Each slice is one code commit and one switch-ledger commit; the shared notes
file keeps every slice's section.

## Gates on each tree

Passed: `npm run lint`, `npm run ledger:switches`, `npm run build`, `npm run
check:first-load`, `node scripts/functions-manifest.mjs --compare 4baac98d`
(268 functions, every definition identical). The ledger also prints 329 "merge
base's" entries; the base prints the same 329 on its own.

First load, gzip bytes, each slice against the one below it (signIn /
studentHome / teacherHome):

- CF2 against the base: +48 / +95 / +88 (builds vary by about 2 bytes). The owner
  accepted up to 0.1 KB. Only the recorder is on the first load; the first cut
  was about +0.5 KB.
- CF3 against CF2: −1 / −4 / +189.
- CF4 against CF3: −5 / −7 / −36 (the fold is not in the build while its switch
  is off).

CF2 browser probe on the production build (`vite preview`):
`docs/plans/2026-12-18-five-classroom-faults/cf2StartupProbe.cjs.txt` and its
`.output.txt`. A signed-out start stored "page … auth:signed-out …"; a reload
moved it to `mm:startup-stages-before`; no request carried a stage; with
localStorage blocked, the sign-in page still renders.

Whole `npm run test:platform`:

- CF2: passed, 21,376 tests, 0 failed, 3 skipped (a commit missing from this
  clone, two emulator-only tests). Audit two: TAKE, nothing owed (row 0bac38c7c).
- CF3: passed, 21,381 tests, 0 failed, the same 3 skipped. Audit two: TAKE,
  nothing owed (row 9d31bbe92).
- CF4: passed, 21,385 tests, 0 failed, the same 3 skipped. Sent to audit two.
  Sweep on this tree: 587 files, 51,726 key strings, 153 touched by the fold,
  0 change verdict with it on.

On the earlier cut (main 33782fbd), CF1 and CF2 passed whole; CF3 had reached
17,409 tests with none failed when it was stopped for the re-cut.

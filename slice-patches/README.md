# Classroom faults slices (lane `claude/lane-classroom-faults`)

Each patch is `git format-patch --stdout` of its slice, cut on `main` at
33782fbd13e634fb070afce3ce4dc6ddcfe4c880 alone, in its own worktree. Apply
with `git am`. Plan: `docs/plans/2026-12-18-five-classroom-faults.md`.

| Slice | Patch | Head | Tree | Commits |
| --- | --- | --- | --- | --- |
| CF1 | `CF1-typing-shortcuts.patch` | 12e0281f0d2e0c61ea060a1c6ecb031f7a26e9f8 | 6f36a0a3863f05fcedb05ec0a001d2d1f0d5fc92 | 1 |
| CF2 | `CF2-startup-stages.patch` | 6fb76cea312c86f47a6e47989127cc38aad7e571 | 994609abb2f237103e2e9b6af68c111c309e1707 | 2 |
| CF3 | `CF3-week-topics.patch` | 3dc2ed5706dd2f9ca73dd199964ae18c84593ce3 | 3d0a1a7f30c9a2f4939d4062f67ba8c75e660987 | 2 |
| CF4 | `CF4-look-alike-fold.patch` | 110f588333604c1a200c444d9b32545902df4a52 | 620943e226ad08637c6fc18332df1f461b2f2c8d | 2 |

## Gates

Passed on each tree: `npm run lint`, `npm run ledger:switches`, `npm run
build`, `npm run check:first-load`, `node scripts/functions-manifest.mjs
--compare 33782fbd` (268 functions, every definition identical).

**Not yet passed: the whole `npm run test:platform`** on each final tree. It
is running, one tree after another; this page says when each passes. A
slice goes to audit two only after its suite passes, one at a time, CF1
first.

First load, gzip bytes against main (signIn / studentHome / teacherHome):
CF1 −4 / −6 / −3 (chunk names), CF2 +447 / +580 / +580, CF3 −7 / −11 / +176,
CF4 −3 / +18 / +16 (chunk names; the fold is not in the build while its
switch is off).

Evidence beside the plan: `cf1-mathEntryContract.output.txt` (the browser
driver, 137 ok), `cf2StartupProbe.cjs.txt` and `.output.txt`.

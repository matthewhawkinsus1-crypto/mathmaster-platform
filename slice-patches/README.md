# Classroom faults slices (lane `claude/lane-classroom-faults`)

Each patch is `git format-patch --stdout` of its slice, cut on `main` at
33782fbd13e634fb070afce3ce4dc6ddcfe4c880 alone, in its own worktree. Apply
with `git am`. Plan: `docs/plans/2026-12-18-five-classroom-faults.md`.

| Slice | Patch | Head | Tree | Commits |
| --- | --- | --- | --- | --- |
| CF1 | `CF1-typing-shortcuts.patch` | dc09a71eec1b1c695a82ead62cbc43406066e3ba | 91cda590399786d3d159e784ed414476c3a011cf | 2 |
| CF2 | `CF2-startup-stages.patch` | 45faa76081ccbc8523175cfc13d2eae6183da235 | 8139efa303dfadd8f9e225afc0b9ee8d76971598 | 6 |
| CF3 | `CF3-week-topics.patch` | 3dc2ed5706dd2f9ca73dd199964ae18c84593ce3 | 3d0a1a7f30c9a2f4939d4062f67ba8c75e660987 | 2 |
| CF4 | `CF4-look-alike-fold.patch` | 1020f0b2baf82c89182a830dde5a462286481fb2 | 2636867521abcb42d2ac529c139d61b965116680 | 3 |

## Gates

Passed on each tree: `npm run lint`, `npm run ledger:switches`, `npm run
build`, `npm run check:first-load`, `node scripts/functions-manifest.mjs
--compare 33782fbd` (268 functions, every definition identical).

**Not yet passed: the whole `npm run test:platform`** on each final tree. It
is running, one tree after another; this page says when each passes. A
slice goes to audit two only after its suite passes, one at a time, CF1
first.

First whole run (stopped at its time limit): CF1 failed `switchLedger`
(ledger lines were not compact; fixed in its second commit); CF2 failed
three existing source contracts its stage lines sat inside (the lines moved,
the contracts unchanged; third and fourth commits); CF3 had no failure before
the stop; CF4 was not reached. Each tree is now run again on its own.

Whole `npm run test:platform`, second run:

- CF1 (tree 91cda590): passed, 21,306 tests, 0 failed, 3 skipped (a commit
  missing from this clone, and two tests that need the emulator). Audit two:
  TAKE, nothing owed (their row f3fb27043 on claude/lane-audit-two).
- CF2 (tree 61708fcb): passed, 21,309 tests, 0 failed, the same 3 skipped, on
  tree 61708fcb. Audit two holds it: the lead asked for a smaller first
  load, and the re-cut above replaces it.

First load, gzip bytes against main (signIn / studentHome / teacherHome):
CF1 −4 / −6 / −3 (chunk names), CF2 +52 / +125 / +124 (recorder only; the first cut was +454 / +558 / +557), CF3 −7 / −11 / +176,
CF4 −3 / +18 / +16 (chunk names; the fold is not in the build while its
switch is off).

Evidence beside the plan: `cf1-mathEntryContract.output.txt` (the browser
driver, 137 ok), `cf2StartupProbe.cjs.txt` and `.output.txt`.

These patches are cut on 33782fbd. The lead will name a new main; CF2–CF4 are
then re-cut on it, each stacked on the one before, and gated again.

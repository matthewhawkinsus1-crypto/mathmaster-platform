# The Texas standards' wording loads after Home

> **Cut again, 24 December, on main `df50a21a8`** with #955, #960 and #962 joined (`joins-df50a21a/`). Sha256 `1108b624383677a0ecf85a386467aec9b9e23e8baff1b3f16d24c4630da81f9e`. Base tree `f8966028a450947a6a21986af10878441374a8f6`, result tree `a043e69c6f3aca0d57fdc47861be05af79612720`. Against the cut before, what differs is nothing: the patch file is the same; every program and test line is the same. Trees and full-suite results named below are the earlier cut's; the full suite on this one is still to run.

Owner's yes: Q339, 23 December: it may be opened and merged when green.

- Patch: `STANDARDS-TEXT-AFTER-FIRST-PAINT.patch`, sha256 `1108b624383677a0ecf85a386467aec9b9e23e8baff1b3f16d24c4630da81f9e`
- Base: the end of the queue, tree `54a731990e6297fd373c865cc2d9c79cc4134404`: main `498674247` (with #964, #925 and #926), then #958, #954 (its head `19680aa7`), #934, #960, #962, row 405 and #963. Tree: `b0d41ace64f600cf9af6af3344454f784cd3b9ca`
- The patch file is the one cut on the earlier end (`b8d6dda1ff3d`, giving `cf43249ecd42`). #954 has since changed two browser checks, `honorsCcmrJourneys.mjs` and `dol2ReviewHonorsJourneys.mjs`; nothing else differs
- This cut differs from the one audited (`2a5a1e97`) only in the ledger's words, which now name Q339. The checks below were made on that cut unless they say otherwise.
- On this cut: ledger 0, lint 0. Downloaded bytes: student Home 707,542 to 700,279 (7,263 less; 6,368 left under the lowered limit), teacher Home 822,571 to 815,400 (7,171 less; 5,607 left), sign-in 15 less. The full platform suite that counts for it is row 480's, whose tree holds this patch too: 22,716 tests, 22,714 pass, 0 fail, 2 skipped. A run on the earlier end was stopped after 17,024 passing tests and no failure, so that this one could start.

## What it does

Both Homes used to download the official sentence of all 272 standards before drawing. Those sentences now come once Home is up. Skill names do not wait: every one is there from the first paint. "Recommended for you" is the only part of either Home that shows the sentences. It already waited for a read before drawing, and now waits for both together.

## Bytes, downloaded

| | Main | With the patch | Smaller by |
| --- | --- | --- | --- |
| Student Home | 706,398 | 699,117 | 7,281 |
| Teacher Home | 821,011 | 813,835 | 7,176 |

As written, student Home is 43,477 bytes smaller and teacher Home 43,231.

## The baseline

Lowered on purpose, by `--write-baseline`: student Home 701,435 to 698,455, teacher Home 820,484 to 812,815. The run was on main `6cfea1a5890e`; main has grown since, and the lower figures were kept. It would have raised sign-in's, so that line was put back. The limit is always the baseline plus 8,192, so lowering it gives part of the saving back:

| Bytes left | Main now | After the 17 listed pull requests (three are on main now) | Those 17 and this patch, baseline lowered | Those 17 and this patch, baseline as today |
| --- | --- | --- | --- | --- |
| Student Home | 3,229 | 2,316 | 6,628 | 9,608 |
| Teacher Home | 7,665 | 6,605 | 6,114 | 13,783 |

## Checks

- Ledger 0, lint 0. 833 related tests pass.
- Full platform suite on the earlier cut (`8dbf62a0`, tree `9d302dac05a4`): 22,460 tests, 22,457 pass, **1 fail**, 2 skipped. The failure was `studentPanel.test.mjs`, "every card carries a plain-language reason and no reason codes". It loads the panel's own module without the wording, which no screen does. It now imports the wording, as the screens do; what it asserts is unchanged. That and the newer main are the only differences in this cut. 
- Full platform suite on this cut: 22,494 tests, 22,491 pass, 1 fail, 2 skipped. The failure was "the places this repository ignores are the allowed ones" (`deploymentVouches.test.mjs`): it found `tests/browser/emulator/firestore-debug.log`, a file an earlier emulator run of this lane had left in that test copy. It is not in the patch. With the file removed, that test file passes, 13 of 13.
- The registry, the 272 names, the skill graph and each skill's description were compared with main's: identical, key order included. A test holds the registry to a fingerprint of main's.
- **Full platform suite again on this cut, whole, in a clean copy: 22,494 tests, 22,492 pass, 0 fail, 2 skipped.**
- Audit eleven: take on this cut, the failure above included: plain main fails the same way with that file there. It agrees the old test was at fault, not the panel. The test it asked for, that the teacher's search keeps the wording, is in.
- Nine new tests. One old test that matched the panel's source text now checks what the panel draws. Ten deliberate faults each turned a test red.
- In a browser, built as for production, with invented students: student Home, My Math Path and "Browse all topics" (two students, Algebra I and II), teacher Home and the teacher's search read word for word as on main. With the file held back four seconds, the panel appeared once, complete, and no code or blank name showed at any moment.
- With the file refused, the panel shows each skill's short name. Opening My Math Path then shows the "MathMaster was just updated" page, as a screen does today when its code cannot be fetched.
- `tests/browser/pathTopicBrowser.mjs`: all scenes pass.
- It joins the 17 listed pull requests with no conflict.

## Not checked

- A real Chromebook or a slow school network.
- PacingControls, the Path simulator and the assessment skill inspector in a browser. A test checks that each brings the wording with it.
- The server emulator files. A test checks that the server's Path plan, the server code that stores the wording, still loads all of it.

## Full suite, 24 December 08:19 UTC

Clean on row 480's tree `475cbe368ab9`: 22,932 tests, 22,930 pass, 0 fail, 2 skipped. This is the one run for the standards' wording, rows 236/233 and row 480 together, on main `df50a21a8` with #955, #960 and #962 joined. It replaces any line above that says the run is still to come. **When #928, #954 and #988 land, main is another tree: these patches need cutting again and another run.**

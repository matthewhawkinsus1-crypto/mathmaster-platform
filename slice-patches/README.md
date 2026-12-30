# Grab the Graph: the patch

| | |
| --- | --- |
| File | `slice-patches/01-grab-the-graph.patch` |
| sha256 | `b5f1e00a8a3ee60cc666e0d1db3f27a24fb6b34e2e453ed8f9743b9466e5469f` |
| Base commit | `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` |
| Tree after | `87393e2d32732518fe1a72fdabe2c8688a22f993` |
| Switch | `GRAB_THE_GRAPH`, off |

Apply it with `git apply --index` on the base commit; `git write-tree` then gives the tree above.

With the switch off, the built app is the same as main's: two exact builds, the base commit and this patch, with the same commit stamp and time, have no difference under `diff -r`. The patch holds its switch ledger records, its tests and its browser check. The results, and what was not checked, are in `docs/handoffs/lanes/build-grab-the-graph.md`.

## The second patch: CI runs the browser check

| | |
| --- | --- |
| File | `slice-patches/02-grab-the-graph-in-ci.patch` |
| sha256 | `35f2d278e973e2d5596837ea8f7eec0492f8d992c03347ea40f07f1366ea8a6d` |
| Base | the first patch, tree `87393e2d32732518fe1a72fdabe2c8688a22f993` |
| Tree after | `67c0fa12d035d2df4d79a93cf78ef80141c6c296` |

One path in `scripts/lib/ciAreas.mjs` and one step in `.github/workflows/student-runtime-browser-gates.yml`, after the new student view's phone bar. The 32 test files that read the CI map or a workflow pass (321 tests), and the check passes started as the step starts it (58 of 58). It has not run on GitHub.

## The third patch: the message after Submit, and the hints

| | |
| --- | --- |
| File | `slice-patches/03-grab-the-graph-message-and-hints.patch` |
| sha256 | `2350efb2d4fcd8e182b35696edcabd5c679458828e0ac5ad9848769e304542f7` |
| Base | the second patch, tree `67c0fa12d035d2df4d79a93cf78ef80141c6c296` |
| Tree after | `be671976e976723acd9f687b6b19af78461572ff` |

Needed before the switch goes on. Audit ten found that the first patch left out the lab's message after Submit. The lab's hint panel was left out too. Both are back under the handles. With the switch off, the built app is still the same as the base commit's under `diff -r`.

## The fourth patch: one more check

| | |
| --- | --- |
| File | `slice-patches/04-grab-the-graph-arrow-keys-do-not-scroll.patch` |
| sha256 | `c47b180284d141c9745b0bb5925a1d3a0727a353d77127f6b8b44de113dbcc4f` |
| Base | the third patch, tree `be671976e976723acd9f687b6b19af78461572ff` |
| Tree after | `f928e799aaca6aa7acdcdf4584e2e0500d20269f` |

Asked for by audit eleven. It changes only `tests/browser/grabTheGraph.mjs`: an arrow key on a focused handle moves the handle and does not scroll the page. The check goes red when the handler stops keeping the key from the page.

## Current cut of Grab the Graph: main `df50a21a8`

Use the order, sha256s and trees in `docs/handoffs/lanes/grab-the-graph-on-df50a21a8.md`; the ones in the sections above are the first cut, on `32a5b9bb4`. The lab's equal-units change (`lab-equal-units/`) and the choice outline are on main with pull request 968.

## Inspect Response on a right answer

A separate fix on main `5f52032a5c5c` is in `slice-patches/two-small-faults/`. Its sha256, tree and checks are in `docs/handoffs/lanes/two-small-faults.md`.

## After a miss, only the chosen option is red

`slice-patches/two-small-faults/ONLY-THE-CHOSEN-OPTION.patch`, on main `e9327740ce0d`. Its sha256, tree and checks are in `docs/handoffs/lanes/only-the-chosen-option.md`.

## A step keeps the cursor

This lane's patch is withdrawn in favour of `step-keeps-the-cursor` on `claude/lane-review-teacher-first-hour`. What is left here is a test to go on top of it, `slice-patches/step-keeps-the-cursor/STEP-CURSOR-platform-test.patch`. See `docs/handoffs/lanes/step-keeps-the-cursor.md`.

## Three approved patches for one pull request

The choice outline and the lab graph with its test: files, trees, checks and the open pull requests they meet are in `docs/handoffs/lanes/three-approved-patches.md`.

## The Gradebook says what it found

`gradebook-says/`: polish rows 644 and 645. Page: `docs/handoffs/lanes/gradebook-says-what-it-found.md`.

## Three recuts on the launch line

`on-c24eba13a/`: the Gradebook words, inspect a right answer, and Grab the Graph. They replace the older cuts here. Page: `docs/handoffs/lanes/three-recuts-on-the-launch-line.md`.

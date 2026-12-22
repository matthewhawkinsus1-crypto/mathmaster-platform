# Build: Grab the Graph

Branch `claude/lane-build-grab-the-graph`, cut from main `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9`. Built behind a switch that is off. Not merged, not deployed, nothing written to production data. The patch, its sha256 and the tree after are in `slice-patches/README.md`.

## What it does

With `GRAB_THE_GRAPH` on, a student matching an absolute value graph in the Transformations Lab (TEKS A2.6C) gets two handles on the grid.

- The **vertex** slides the graph and changes h and k.
- The **arm** makes the graph steeper or flips it and changes a. The student can also press anywhere on their own graph's arms to take hold of it.
- The equation is rewritten as they drag. The a, h and k boxes stay beside it, and typing moves the graph.
- By keyboard: Tab to a handle, arrow keys to move half a unit, Shift with an arrow to move five times as far. The focused handle has a ring and two guide lines. A screen reader hears the equation shortly after the movement stops.
- One drag is one Undo.

Both handles land on the half-unit grid. The arm's a is rise over run from the vertex, sent to four decimals (1/3 is sent as 0.3333).

## What stays the same

- The answer sent is still a, h and k. The server's grader is not changed.
- `src/tools/shared/CoordinatePlane.jsx` is not touched, so every other tool that uses it draws from the same file. The handles are a layer on top of it.
- Every other family and mode, an item with a b box, and a target that is off the half-unit grid keep today's panel. The "identify" mode keeps its boxes.
- With the switch off, the built app is byte for byte main's.

## Files

Changed: `vite.config.js` (one import, one define), `src/tools/transformations/TransformationsLab.jsx` (two imports, one fold), `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` (two rows), `tests/platform/forcedColorsStylesheet.test.mjs` (one line in its list of drawings).

New: `grabTheGraphSwitch.js`, `grabTheGraphModel.js` and `grab/GrabTheGraph.jsx` in `src/tools/transformations/`; two tests in `tests/platform/`; the browser check `tests/browser/grabTheGraph.mjs` with its page and two configs; the switch ledger's four records and notes.

## The third patch, after audit ten

Audit ten accepted the grading half of the first patch with the switch off, and found that the lab's message after Submit was missing with it on. The third patch, `slice-patches/03-grab-the-graph-message-and-hints.patch`, puts back that message and the lab's hint panel. The hint panel shows only where a question has no platform hint ladder; a source test holds it, and it was not opened in a browser.

It also adds tests for two faults the audit planted that had stayed green: a vertex height off the half-unit grid, and a drag the browser cancels. The browser check's page told the question that every answer was wrong; it now passes on the lab's own result.

Run on commit `4c26b48af`, which holds all three patches:

| Check | Result |
| --- | --- |
| Full platform suite | 22,117 tests: 22,115 pass, 0 fail, 2 skipped (they need the emulator) |
| Tools suite | 2,029 tests: 2,029 pass, 0 fail |
| Off build against main's | no difference under `diff -r` |
| Browser check, 1366x768 | 64 of 64 |
| Lint, writing standard, first-load budget, switch ledger | pass |

## The fourth patch, after audit eleven

Audit eleven's verdict on the screen half is to take it with one test added; its own full suite run was still to come when it reported. The fourth patch, `slice-patches/04-grab-the-graph-arrow-keys-do-not-scroll.patch`, adds that test: an arrow key on a focused handle does not scroll the page. Only the browser check's file changes, and it now passes 70 of 70. The full platform suite was not run again for it; the platform tests that read the browser checks were.

## Checks on the first patch

Run on commit `ef04a7ccd`, whose tree is the patch's tree.

| Check | Result |
| --- | --- |
| Full platform suite | 22,116 tests: 22,114 pass, 0 fail, 2 skipped (they need the emulator) |
| Tools suite (`tests/tools`) | 2,029 tests: 2,029 pass, 0 fail, 0 skipped |
| Off build against main's | no difference under `diff -r` |
| Lint, writing standard, production build | pass |
| First-load budget | within baseline |
| Functions manifests | 280 and 4 functions, every definition identical |
| Switch ledger | six hunks, all behind the switch |
| Browser check, 1366x768 | 58 of 58: by mouse, by keyboard alone, typing, reload, dark, forced colours, phone width, Work View, and in the app with its bars |
| Accessibility scan (axe) | the switch adds no finding |

The new tests fail on main without the change. They also fail when the fold is removed, when the switch is turned on, and when a is rounded too far. The real grader accepts 1/2, 1/3 and 1/4 as dragged, and refuses a graph one grid step off.

The first full run failed four platform tests and one tools test because of this change, and all five are fixed in the product. The panel moved to its own folder, the handle layer is named for the contrast themes, and the fold goes around the lab's whole panel so its six modes read as on main. One existing test gained a line: `forcedColorsStylesheet.test.mjs` lists every drawing, and the handle layer is now on its list. No test was loosened.

## The teacher's screens, walked

Walked on 2026-12-22 at 1366x768, in the real app over the in-memory school (`tests/browser/teacherWorkflow`), local build only. No request left the machine. Each screen was opened twice, with the switch on and off. One made-up student matched the same graph each time: by the arrow keys with the switch on, by typing with it off.

| Screen | On against off |
| --- | --- |
| The student's page in Grades: credit, tries, time | same words |
| View Student Work | same picture, pixel for pixel. It opens the student's scratchpad, not the tool |
| Inspect Response | same words |
| Review assignment (Pre-Flight), with the lesson `L1_Absolute_Value_Transformations_Bridge_20260828.json` | same words |
| "See it as a student" in that review | the live tool, so the handles show on 2 of its 4 matching questions. The other two are a cubic and one with a b box, and keep today's boxes |
| View as Student on an assignment | the live tool, so the handles show |

The question editor would not open on the stand-in lesson, on or off: that lesson has no saved source to edit.

## Not checked

- A real screen reader. The words it is given were read from the page, not heard.
- A real school Chromebook. The browser was desktop Chromium at 1366x768.
- Dragging by touch.
- The response inspector showing the submitted a, h and k. The in-memory school keeps no snapshot of this answer, so the inspector says it is unavailable, with the switch on or off.
- The rules and emulator suites, and CI's other browser checks. The second patch's step has not run on GitHub. No file they cover changed, apart from the lab behind the switch.

## For the integrator

- The second patch, `slice-patches/02-grab-the-graph-in-ci.patch`, puts the browser check in CI: one path and one step. It goes on top of the first.
- Turning it on is one line, `GRAB_THE_GRAPH = true`. `grabTheGraphFold.test.mjs` pins it to false, so that test changes with it.
- `vite.config.js` will need a re-cut when the other waiting patches land.

## Polish notes

- The names "vertex" and "arm" are always shown. At the start they can sit on an axis number, and on a phone they are close together. They could hide after the first drag.
- In the dark theme the a, h and k labels sit on a slightly lighter patch than the panel.
- At 1366x768 with the app's bars, the grid and Submit fit on one screen only after the student scrolls to the question.
- A drag still held when time runs out is not in the answer. Only a released drag is.
- The arm's dot can be far from the vertex when a is small: at a = 1/3 it is three units across.
- "Identify", where the student reads a, h and k off a drawn graph, could show the handles' equation as a check after it closes. Not built.
- Parabolas would work with the same two handles. Not built.
- At 200% zoom the k box cuts "1.5" off at its right edge (audit eleven).

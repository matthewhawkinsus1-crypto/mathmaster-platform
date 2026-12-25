# Grades 6 to 8, patch 3: place a point on a number line

For audit eight (screens) and audit ten (server). Behind `PLACE_A_POINT`, which is **false**.

| | |
|---|---|
| Patch | `slice-patches/GRADES-6-8-3-place-a-point.patch` |
| sha256 | `7798778fda407c89d1ff820d4979520864020832029227e91dd3c415c9a2cbce` |
| Base | Patch 2's head, `b1174579080a` |
| Head, tree | `8dba811e14a0`, tree `a44f8d60ff90` |

Patch 3 does not use patch 2's code. They are stacked because both add a line to `vite.config.js` and `pathQuestionQuality.mjs`.

## Recut on 25 December: these facts replace the ones below

- **Base:** patch 2 of this recut, tree `c2d354ddf463`, on `main` `ec2d0ec5700a`.
- **sha256:** `8348e16844572fc5d3ea36bba00bac28cb23b0d8b5a44aedec7c065d1e358821`.
- **End tree:** `7d7557e42378c36f20b980b92cba6ac025cc7995`. `git am` on the base gives the same tree. 2 commits.
- `main` changed both questions these drafts replace (6.2C `location-between` and `ordered-three`), so both drafts have a higher version.
- **Checked on the end of the whole set (patches 1, 2, 3, 5, 6, 7, 8):** 5,358 related tests pass, 0 fail (569 files). Lint, build and the first-load budget pass. The switch ledger, measured from `main`, exits 0 after every patch. The `polish-screens` job: 54 of its 54 checks pass on that end tree.
- **Not run on the recut:** the full platform suite, and the screens by eye. The suite and screen results further down are from the first cut.

## What it does

Number Line and Intervals gets a mode where the student places named points.

- **Keyboard alone is enough.** Tab reaches the line. The arrow keys move a marker one mark at a time, Home and End go to the ends, and Enter puts the point down. Buttons and a click do the same.
- **Nothing gives the answer away.** The screen reader says "Point A placed 1 mark to the right of 1", never the value.
- **The rule for a right answer.** Each point must be on its exact place. If the question states a distance, a point within that distance is right, and a point exactly that far away counts. The student sees the distance under the line.
- **The server grades it**, with the same code the browser uses. The answer never goes to the browser in My Math Path.
- **It refuses a question that cannot be answered fairly:** a place between two marks, a point where the marker already starts, or a distance so wide that the wrong mark would pass.
- **It refuses a blank answer key.** Audit ten found that one made of a space was read as 0.
- **A half-placed answer is not complete**, so a deadline does not hand it in. A test holds this.
- **After a reload the points come back.** A test reads the dots off the drawing, from a draft saved in Chromium and from damaged copies of it. The platform's draft sweep (`toolDraftRestoreSweep.test.mjs`) now opens this tool too, with the switch on. Audit ten found that it did not.
- **Six questions wait in `drafts/`:** 6.2B (1), 6.2C (4) and 8.2B (1). They are in neither bank.

**One test here is for patch 1.** Audit ten asked for it: where the method is withheld, the Graphing tool's snap note says only that points snap, and the tool passes that on. It is in this patch so that patches 1 and 2 stay as audited. 2 of 2 planted faults turned it red.

## With the switch off

- The mode has no grading declaration, no contract and no grader, so the server refuses it. Interval questions are graded as before.
- **The browser build is byte for byte patch 1's**, all 783 files, with the build stamp held fixed. First load is the same.

## Proof

- `placePointSwitchedOff.test.mjs` and `placePointOnTheLine.test.mjs`: 19 tests, one of which drives the tool with keys only.
- **Planted faults:** 20 of 20 turned a test red, then 2 of 2 for audit ten's two points, and 3 of 3 for the reload.
- **A real browser**, switch on, all six questions by keyboard alone: every point landed where it should, at 1366x768 and 390 wide, with no sideways scroll. I looked at dark mode too.
- **A trial with both switches on** and all the drafts in the bank: the bank-wide key check passes. Only the tests that pin the bank's counts, and the tests that pin "off", fail.
- **Suite:** 22,161 pass, 0 fail, 2 skipped. **Lint** and the **ledger** exit 0.

## To turn it on

The steps are in `docs/handoffs/lanes/grades-6-8-tools.md`.

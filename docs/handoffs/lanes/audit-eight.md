# Audit eight: verdicts

Independent audit lane for the integrator, beside audits six and seven. Newest first. Every number below is this lane's own unless it says otherwise.
Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

Queue, by what an evaluator from another district meets first (the owner's order of 22 December, through the integrator):
1. Teacher-facing fixes from `claude/lane-polish-fixes`, `claude/lane-accessibility-fixes` and `claude/lane-content-fixes`, and the guides of `claude/lane-teacher-guides`.
2. `claude/lane-grades-6-8-tools` and `claude/lane-new-courses-geometry-precalc-calculus`, in the order they arrive (the new courses' grading patches under `functions/shared` go to audit six).
3. Fixes to today's student view.

Main is `d542afea7b2f`. No patch has reached me yet, so there is no verdict on this page.

## Polish notes

Raised only; none of these holds a patch unless its row says so.

None yet.

## The base I compare against

- Main `d542afea7b2f` built twice with the same stamp: 783 files, all 783 the same byte for byte, so any file that differs under a patch differs because of the patch.
- **The polish faults on main, reproduced by my own driver** on the real app (in-memory Firebase), a student in an open Warm-Up:

| Fault | What I measured on main |
| --- | --- |
| The Warm-Up band covers the question bar (1366 x 768) | Scrolled 400 px or more: Back, Previous, the question list, Next, Overview and Show progress are all under the band. The band is pinned at 39 to 88 px and the bar at 45 to 97 px. |
| The Warm-Up pop-up is in the way | On a laptop it lies over Hide task and Open Work View. On a phone it lies over the whole question bar, and over a Spotlight request's two buttons. |
| The bottom tool bar covers the question (1366 x 768) | The bar is 900 x 133 px in a page 1,084 px wide, and answer cards lie under it. |
| A Spotlight request is out of sight | A student scrolled into the question gets it 513 px above the top of the screen, with focus unmoved. |
| Calculator keys (scientific) | The number keys are out of order, in rows of four. |
| "Open full student record" (both widths) | The panel closes, no record opens, and the teacher is back in the list with focus on the student's name. The "Open" button beside the name does open the record. |

Not checked on screen by me yet: the sample name (it is in the code of the create-student form) and the ranked list.

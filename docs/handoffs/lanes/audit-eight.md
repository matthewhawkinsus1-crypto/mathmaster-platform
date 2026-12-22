# Audit eight: verdicts

Independent audit lane for the integrator, beside audits six and seven. Newest first. Every number below is this lane's own unless it says otherwise.
Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

Queue, in the integrator's order: `claude/lane-polish-fixes`; `claude/lane-grades-6-8-tools` patch 1, then 2 and 3; `claude/lane-new-courses-geometry-precalc-calculus` (its grading patches under `functions/shared` go to audit six); `claude/lane-teacher-guides`.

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

Not reproduced by me yet: "Open full student record", the sample name, and the ranked list.

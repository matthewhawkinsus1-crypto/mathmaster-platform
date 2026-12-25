# #1005 joined with #1003 (which holds #1006) and #1009

`JOIN-1005-WITH-1003-AND-1009.bundle`, sha256 `00ce09d5d1b003cb5a37dfd085d82baa9d9dd0545f2040b3784e96c4f3cc72fb`, holds `refs/heads/zz-join`: commit `9021f5f255f54ccd20a05a125d12fa2d2d020424`, tree `873c357fd4b3b39fb5d4c5973bd2d8777942858b`.

Five commits on #1005's head `1cea3328f2d0`: the merge of #1003's head `4aef67535806`, the merge of #1009's head `efb3dbd13526`, one ledger commit, then the second cure of F3 and its ledger commit. Main `ec2d0ec5700a` (#1006 merged) adds nothing: merged with it the tree is the same. A push of it to #1005's branch is a fast-forward. To use it:

    git fetch slice-patches/join-1005/JOIN-1005-WITH-1003-AND-1009.bundle refs/heads/zz-join

**Joined by hand, both sides kept:**

- `StudentLearningPath.jsx`: #1003's heading for a teacher, and the decluttered mark on the line under it.
- `WeeklyPathGoalPanel.jsx`: #1003's "what the student reads" frame, with the decluttered mark on the sentence inside it. "Practice is being prepared" still stays.
- Four ledger pages. The two lines changed by both have one record each that names both yeses (Q459; Q191 and Q476).

Ledger from main `ec2d0ec5700a` in one step: 0. Lint: 0. Test names lost, against main and all three heads: 0.

**F3 again.** #1005's own CI at `1cea3328f2d0` is red on F3 alone (78% hidden at 633): the first cure asked for the scroll by itself, and Chrome 140 leaves out the reserved room there as well. Seen here since on the real Chrome for Testing 140.0.7339.16. The page now measures: if the button lies over the result it scrolls by the overlap and 18 pixels, with `actionBarFocusOverlap`, which the page already uses for the Tab key. F3 passes on that Chrome and on 159. The case's imitation of an older Chrome now does what 140 does, and is red for the first cure. `PLACE-6-CI-FIX.patch` alone is therefore not enough.

**Ready, 25 December.** On tree `873c357fd4b3`:

| Check | Result |
| --- | --- |
| `accessibilityFixes.mjs`, on Chrome 140 and on 159 | 65 of 65 on each |
| F3 at every height from 560 to 768, on both | clear at all 209. #1005 as it is: covered at 58 heights on Chrome 140, 612 to 669; none on 159 |
| `polish-screens` | 54 of 54 |
| Related platform tests | 6,818 pass, 0 fail |
| Build, first load | pass, within the baseline |
| Ledger from main `ec2d0ec5700a` in one step; lint | 0 |
| Test names lost, against main and the three heads | 0 |
| Audit eight | TAKE on `9021f5f255f5`, run on the real Chrome 140; its TAKE of `dd1330cc29cf` is withdrawn for F3 |

No full platform suite was run.

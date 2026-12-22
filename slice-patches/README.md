# Plane Space: the patches

Lane `claude/lane-build-plane-space`. Seven patches, each made with `git format-patch` and meant to be applied in this order with `git am`, the first onto main at `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9`. Nothing here is merged or deployed. The switch `PLANE_SPACE` ships off in every one of them.

This folder and the lane's handoff page are not inside any patch. "Tree after" is `git rev-parse 'HEAD^{tree}'` after applying the patches so far, in order, in a fresh worktree of the base.

Patch 1 is a run of commits on the branch as it stands. Patches 2 to 7 are in delivery order, not branch order, because later fixes (two of them asked for by the grading auditor) were committed on the branch after other work, and history on the branch is never rewritten. They were put together in a scratch worktree by replaying the branch's own commits. Patch 7 is cut on the content fixes lane's lesson: apply that lane's patch with `git apply` after patch 6, then `git am` patch 7. Its "tree after" includes that lane's patch. The branch's tip holds the same code as the seven patches, without that lane's patch.

| Patch | Applies onto | Made from (commits on the branch) | Tree after | sha256 of the file | Commits in the file | Full platform suite on that tree |
|---|---|---|---|---|---|---|
| `PLANE-SPACE-1-SWITCH.patch` | main `32a5b9bb41f4` | `32a5b9bb4..44bf2ffac` | `e8efa1fd451f36cc603946b3c32e532d391bafce` | `ac8ac5406d41c424407f1dfae4db536bc5e41ce54acb78ec139ea52e7922fa6f` | 3 | 22117 tests, 22115 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-2-BUILD.patch` | `PLANE-SPACE-1-SWITCH` | `44bf2ffac..c23c7e352`, `b3a9f836c`, `5291bf28d` and `ebe544735` (the parts for this patch) | `d3567e810c839c50dcc905a07f3f3a6f7757e1ca` | `594119073403ed5cee3e96135b27f8dbd044901425290d16736c521005af2755` | 6 | not run yet |
| `PLANE-SPACE-3-TURN.patch` | `PLANE-SPACE-2-BUILD` | `c23c7e352..e16b6aee6`, `5291bf28d` and `ebe544735` (the parts for this patch) | `30587978ce71e7e9d645e1eec5468bcde4df502f` | `02b957093413abcb96892493d19d3aeaf6c0c0a94c7afe9b8f763be3cca13053` | 3 | not run yet |
| `PLANE-SPACE-4-FIT.patch` | `PLANE-SPACE-3-TURN` | `e16b6aee6..eee58c04d` | `30afe02a4036841e725b58d30338083fa812fb51` | `5391e9cb8f6277e5d714af3ff8dbb3422fdedd82c6863358ffe88d68d8c8651e` | 4 | not run yet |
| `PLANE-SPACE-5-TEACHER.patch` | `PLANE-SPACE-4-FIT` | `eee58c04d..daba40ced`, `316eb9972`, `8b26c224a`, `9d4cad229`, `69c957ee5`, `a25920f15`, `5291bf28d` and `ebe544735` (the parts for this patch) | `40c69f284bd75692a02c3ea8a3e0b9b8fe62091a` | `11d9c955c56c50a36adf3c83d9d72729e074cb68e80c2361940d0c07c0943a63` | 9 | not run yet |
| `PLANE-SPACE-6-SERVER.patch` | `PLANE-SPACE-5-TEACHER` | `62513438b..73d75c1fd` | `06140e9f36244c618c3b911deac086db6b2eebec` | `dc9dc8c2bfeb2cfe047d92c6e8965be2c80356cf6054b0c98bbadf45c52c21a8` | 3 | not run yet |
| `PLANE-SPACE-7-LESSON.patch` | `PLANE-SPACE-6-SERVER`, then the content fixes lane's `SYSTEMS-3X3-LESSON.patch` (sha256 `968f4b89dca55ff7c1371e2fb6d2e2e3de7e9bd57d43cc376578953981a27d70`) | the lesson's changes between `daba40ced` and `b973e444f`, as one commit | `0d1d11036130c157ccfb48979ad18051c6b1b45a` | `3216dd981e432c656fce81d4685c15100f8b73732721f8ec01cfa8489743dc00` | 1 | not run yet |

What each one is:

- **PLANE-SPACE-1-SWITCH**: The switch (off) and the tool's registration in every registry, each behind the switch.
- **PLANE-SPACE-2-BUILD**: "Build it": the student tilts and slides three planes; the browser sends twelve whole numbers; the server works out how the planes meet in exact whole-number arithmetic and marks it.
- **PLANE-SPACE-3-TURN**: "Turn the planes": the browser sends the list of moves; the server replays them on its own copy of the system, refuses a move that is not legal, and checks the last form.
- **PLANE-SPACE-4-FIT**: Fits 1366 by 768 with the app's own bars; the contrast themes and forced colours; reduced motion; sound (off unless turned on); the browser check that holds all of it.
- **PLANE-SPACE-5-TEACHER**: Teacher side: a lesson question's `planeSpace` block is compiled to the tool; Pre-Flight blocks an item that cannot be given; the teacher's preview says how it is marked; View Student Work shows the equations built and every move.
- **PLANE-SPACE-6-SERVER**: The real grading function on the Firestore emulator, switch on and switch off; and what a blank answer is, on the tool's declaration, in the shape the blank-submit rule reads.
- **PLANE-SPACE-7-LESSON**: Last. Content only: the Algebra II lesson "3×3 Systems: Planes & Elimination". Two plane questions carry a `planeSpace` block. Cut on the content fixes lane's lesson, which is still with its auditors; if that changes, this is cut again.

To check a file: `sha256sum slice-patches/<name>.patch`. To check the trees: in a fresh worktree of the base, `git am` the files in order and read `git rev-parse 'HEAD^{tree}'` after each.

The gates each patch passed, with exact counts, what was not checked, and the polish notes are in `docs/handoffs/lanes/build-plane-space.md`.

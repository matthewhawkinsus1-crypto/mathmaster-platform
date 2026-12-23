# Plane Space: the patches

Lane `claude/lane-build-plane-space`. Seven patches, each made with `git format-patch` and meant to be applied in this order with `git am`, the first onto main at `0d0883f236ff09ea0276b275b392b8e7cb9c8619` with pull request 946 (head `4b07fd7176`) merged in (tree `cb25ed700f72`). Nothing here is merged or deployed. The switch `PLANE_SPACE` ships off in every one of them.

This folder and the lane's handoff page are not inside any patch. "Tree after" is `git rev-parse 'HEAD^{tree}'` after applying the patches so far, in order, in a fresh worktree of the base.

**Cut again on 23 December for main as it then was** (the integrator's word, after 80 commits landed). The branch itself still starts from the older main `32a5b9bb41f4` and is not rebased; the patch files are what apply to the new one. Every patch was assembled in a scratch worktree of the new main from this branch's commits. Patches 2 to 7 are in delivery order, not branch order, because later fixes (two of them asked for by the grading auditor) were committed on the branch after other work, and history on the branch is never rewritten. They were put together in a scratch worktree by replaying the branch's own commits. Patch 7 is cut on the content fixes lane's lesson: apply that lane's patch with `git apply` after patch 6, then `git am` patch 7. Its "tree after" includes that lane's patch. The branch's tip holds the same code as the seven patches, without that lane's patch.

| Patch | Applies onto | Made from (commits on the branch) | Tree after | sha256 of the file | Commits in the file | Full platform suite on that tree |
|---|---|---|---|---|---|---|
| `PLANE-SPACE-1-SWITCH.patch` | main `0d0883f236ff` with pull request 946 (`4b07fd7176`) merged in, tree `cb25ed700f72` | `32a5b9bb4..44bf2ffac` picked onto the new main (two clashes, both sides kept), then the blank rule from patch 6's commit and the ledger records keyed again | `f82a6c65d75e1e9c4e71ce9d638fb5b71ab57eec` | `e184ca11b56d4b2c0ece7f1de79df4ab0990c93e535545a816de414121744f7c` | 5 | not run yet |
| `PLANE-SPACE-2-BUILD.patch` | `PLANE-SPACE-1-SWITCH` | `44bf2ffac..c23c7e352`, `b3a9f836c`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `fb9713ee404c2e575138f87ff650cb8c99a6bb9c` | `f6e876cf80ad7fd0da4fd259426d7637f842def56f3e911c5da2809c9a992f9f` | 6 | not run yet |
| `PLANE-SPACE-3-TURN.patch` | `PLANE-SPACE-2-BUILD` | `c23c7e352..e16b6aee6`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `8d6231b2537409f871ead3bebfd12a2e25f5c91e` | `14ee94e7a3288699f9a50c885dc47c6b328e6db821ffd0f50d796ff2e3651514` | 3 | not run yet |
| `PLANE-SPACE-4-FIT.patch` | `PLANE-SPACE-3-TURN` | `e16b6aee6..eee58c04d` | `c736d75567220b9fa6c8b6a3da02db56bf5e17b2` | `72b11d6a89430abcf19c432f29005b77eb37bf6e1e6c5edcc0174e5f9e653f41` | 4 | not run yet |
| `PLANE-SPACE-5-TEACHER.patch` | `PLANE-SPACE-4-FIT` | `eee58c04d..daba40ced`, `316eb9972`, `8b26c224a`, `9d4cad229`, `69c957ee5`, `a25920f15`, `10c4cbccd`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `de8180525d3174363f84585819ac1f5ee99c4d9a` | `c0bb6e4584388baf27e3f56737225c4803bc46247a473206e1ccd1a907383941` | 11 | not run yet |
| `PLANE-SPACE-6-SERVER.patch` | `PLANE-SPACE-5-TEACHER` | `62513438b..73d75c1fd` | `da409c12fe11dde18f4830d1395d8605d0489839` | `41d5ae1b55a1a038359ed64b18c82f97cd8113a293bd5a087caf549ce5950ea9` | 4 | not run yet |
| `PLANE-SPACE-7-LESSON.patch` | `PLANE-SPACE-6-SERVER`, then the content fixes lane's `SYSTEMS-3X3-LESSON.patch` (sha256 `968f4b89dca55ff7c1371e2fb6d2e2e3de7e9bd57d43cc376578953981a27d70`) | the lesson's changes between `daba40ced` and `b973e444f`, as one commit | `f3e0fde23a4d2f7446ae3fcd9d7023aa666c9378` | `6fa9588d87593a58cf8c82b25d6e13e72dd131b8ede143a7e160d5af1530ebbc` | 1 | not run yet |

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

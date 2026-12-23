# Plane Space: the patches

Lane `claude/lane-build-plane-space`. Seven patches, each made with `git format-patch` and meant to be applied in this order with `git am`, the first onto main at `474dd9eef5ed02152dbe2b71477019801cc1e3ea`. Nothing here is merged or deployed. The switch `PLANE_SPACE` ships off in every one of them.

This folder and the lane's handoff page are not inside any patch. "Tree after" is `git rev-parse 'HEAD^{tree}'` after applying the patches so far, in order, in a fresh worktree of the base.

**Cut again on 23 December for main as it then was** (the integrator's word, after 80 commits landed). The branch itself still starts from the older main `32a5b9bb41f4` and is not rebased; the patch files are what apply to the new one. Every patch was assembled in a scratch worktree of the new main from this branch's commits. Patches 2 to 7 are in delivery order, not branch order, because later fixes (two of them asked for by the grading auditor) were committed on the branch after other work, and history on the branch is never rewritten. They were put together in a scratch worktree by replaying the branch's own commits. Patch 7 is cut on the content fixes lane's lesson: apply that lane's patch with `git apply` after patch 6, then `git am` patch 7. Its "tree after" includes that lane's patch. The branch's tip holds the same code as the seven patches, without that lane's patch.

| Patch | Applies onto | Made from (commits on the branch) | Tree after | sha256 of the file | Commits in the file | Full platform suite on that tree |
|---|---|---|---|---|---|---|
| `PLANE-SPACE-1-SWITCH.patch` | main `474dd9eef5ed` | `32a5b9bb4..44bf2ffac` picked onto the new main (two clashes, both sides kept), then the blank rule from patch 6's commit and the ledger records keyed again | `1471f1107bbd000ee7f057f72a5a3ab04f0d4f2c` | `e184ca11b56d4b2c0ece7f1de79df4ab0990c93e535545a816de414121744f7c` | 5 | 22117 tests, 22115 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-2-BUILD.patch` | `PLANE-SPACE-1-SWITCH` | `44bf2ffac..c23c7e352`, `b3a9f836c`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `f62514a119967e1ef218ade8e1925948fb2c19d9` | `f6e876cf80ad7fd0da4fd259426d7637f842def56f3e911c5da2809c9a992f9f` | 6 | 22117 tests, 22115 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-3-TURN.patch` | `PLANE-SPACE-2-BUILD` | `c23c7e352..e16b6aee6`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `7d8e2b491eb32b575eebe452a697f8d9da69b40c` | `14ee94e7a3288699f9a50c885dc47c6b328e6db821ffd0f50d796ff2e3651514` | 3 | 22117 tests, 22115 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-4-FIT.patch` | `PLANE-SPACE-3-TURN` | `e16b6aee6..eee58c04d` | `8423a7c43352039d6dfabb2348cfd2d4faddce7a` | `72b11d6a89430abcf19c432f29005b77eb37bf6e1e6c5edcc0174e5f9e653f41` | 4 | 22117 tests, 22115 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-5-TEACHER.patch` | `PLANE-SPACE-4-FIT` | `eee58c04d..daba40ced`, `316eb9972`, `8b26c224a`, `9d4cad229`, `69c957ee5`, `a25920f15`, `10c4cbccd`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `9cc71ba3126d372247dfaa0f2ce80f3d717e3c94` | `b8b24907ccf8b9d209a682a424c991494a2e50896f5a8f877cfa62f374c297a5` | 10 | 22137 tests, 22135 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-6-SERVER.patch` | `PLANE-SPACE-5-TEACHER` | `62513438b..73d75c1fd` | `08600d2ff16cc1237aec4386e2e7a2e6937f372f` | `cb1483fa997093f02553af85fea97db69a519cce2d0b0ba3ec6f0b9eaf076248` | 4 | 22140 tests, 22138 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-7-LESSON.patch` | `PLANE-SPACE-6-SERVER`, then the content fixes lane's `SYSTEMS-3X3-LESSON.patch` (sha256 `968f4b89dca55ff7c1371e2fb6d2e2e3de7e9bd57d43cc376578953981a27d70`) | the lesson's changes between `daba40ced` and `b973e444f`, as one commit | `3e25b6cebe91272d4d706d4c5e7a6fcc11cf38c9` | `97302b4a2e7b74335f257a6e5eec3c8028ee8da2f23117c0ab89dbc8bad4760f` | 1 | 22151 tests, 22149 pass, 0 fail, 2 skipped |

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

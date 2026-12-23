# Plane Space: the patches

Lane `claude/lane-build-plane-space`. Seven patches, each made with `git format-patch` and meant to be applied in this order with `git am`, the first onto main at `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9`. Nothing here is merged or deployed. The switch `PLANE_SPACE` ships off in every one of them.

This folder and the lane's handoff page are not inside any patch. "Tree after" is `git rev-parse 'HEAD^{tree}'` after applying the patches so far, in order, in a fresh worktree of the base.

Patch 1 is a run of commits on the branch as it stands. Patches 2 to 7 are in delivery order, not branch order, because later fixes (two of them asked for by the grading auditor) were committed on the branch after other work, and history on the branch is never rewritten. They were put together in a scratch worktree by replaying the branch's own commits. Patch 7 is cut on the content fixes lane's lesson: apply that lane's patch with `git apply` after patch 6, then `git am` patch 7. Its "tree after" includes that lane's patch. The branch's tip holds the same code as the seven patches, without that lane's patch.

| Patch | Applies onto | Made from (commits on the branch) | Tree after | sha256 of the file | Commits in the file | Full platform suite on that tree |
|---|---|---|---|---|---|---|
| `PLANE-SPACE-1-SWITCH.patch` | main `32a5b9bb41f4` | `32a5b9bb4..44bf2ffac` | `e8efa1fd451f36cc603946b3c32e532d391bafce` | `ac8ac5406d41c424407f1dfae4db536bc5e41ce54acb78ec139ea52e7922fa6f` | 3 | 22117 tests, 22115 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-2-BUILD.patch` | `PLANE-SPACE-1-SWITCH` | `44bf2ffac..c23c7e352`, `b3a9f836c`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `11d8a5fbacbd621b35757bc20cea50a9f2c55e15` | `48956ac12a216f3c5b964f997b8c95c104c1ead996e611ec5cb71bf2e99e69ee` | 6 | 22117 tests, 22115 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-3-TURN.patch` | `PLANE-SPACE-2-BUILD` | `c23c7e352..e16b6aee6`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `28279800e92f40af13946b4d70b1f0c797a2dc12` | `2b40f53132135d3d0b4e3373d3ba072a8808883b58928ea277f8f5e94eb18048` | 3 | 22117 tests, 22115 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-4-FIT.patch` | `PLANE-SPACE-3-TURN` | `e16b6aee6..eee58c04d` | `b67f8c7e1896d3ea3882a0c19a916109347600fa` | `f2e2618de3be84afdf05375f06a0306e9014172452071f2cc51abb354b9a90f8` | 4 | 22117 tests, 22115 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-5-TEACHER.patch` | `PLANE-SPACE-4-FIT` | `eee58c04d..daba40ced`, `316eb9972`, `8b26c224a`, `9d4cad229`, `69c957ee5`, `a25920f15`, `10c4cbccd`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `e43b3cb7b34e9bc8bb85e7f45b164a0848d39b4e` | `6d081171ab6221ca1c985ca284138c37f6a2ea19432492dc2d3a9fa84051c302` | 10 | 22137 tests, 22135 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-6-SERVER.patch` | `PLANE-SPACE-5-TEACHER` | `62513438b..73d75c1fd` | `c57f11428ea896873d167f041ae8959b0c83d26f` | `1cba3a22311efa63c769e61ebb02fa9b1784354ce3d55faf2e14b4bf1414e856` | 3 | 22140 tests, 22138 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-7-LESSON.patch` | `PLANE-SPACE-6-SERVER`, then the content fixes lane's `SYSTEMS-3X3-LESSON.patch` (sha256 `968f4b89dca55ff7c1371e2fb6d2e2e3de7e9bd57d43cc376578953981a27d70`) | the lesson's changes between `daba40ced` and `b973e444f`, as one commit | `952a52b0dfd0893bfc565dddea878ce961735240` | `47aaae9acdefa4a4b1a4dd092eba62332d1e3b3a21098bb79c4323264fcd6cde` | 1 | 22151 tests, 22149 pass, 0 fail, 2 skipped |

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

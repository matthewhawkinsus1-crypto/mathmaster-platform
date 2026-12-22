# Plane Space: the patches

Lane `claude/lane-build-plane-space`. Seven patches, each made with `git format-patch` and meant to be applied in this order with `git am`, the first onto main at `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9`. Nothing here is merged or deployed. The switch `PLANE_SPACE` ships off in every one of them.

This folder and the lane's handoff page are not inside any patch. "Tree after" is `git rev-parse 'HEAD^{tree}'` after applying the patches so far, in order, in a fresh worktree of the base.

Patches 1 to 4 are runs of commits on the branch as they stand. Patches 5, 6 and 7 are in delivery order, not branch order, because later fixes to patch 5 and the lesson were committed on the branch after other work, and history on the branch is never rewritten. They were put together in a scratch worktree by replaying the branch's own commits. Patch 7 is cut on the content fixes lane's lesson: apply that lane's patch with `git apply` after patch 6, then `git am` patch 7. Its "tree after" includes that lane's patch. The branch's tip holds the same code as the seven patches, without that lane's patch.

| Patch | Applies onto | Made from (commits on the branch) | Tree after | sha256 of the file | Commits in the file | Full platform suite on that tree |
|---|---|---|---|---|---|---|
| `PLANE-SPACE-1-SWITCH.patch` | main `32a5b9bb41f4` | `32a5b9bb4..44bf2ffac` | `e8efa1fd451f36cc603946b3c32e532d391bafce` | `ac8ac5406d41c424407f1dfae4db536bc5e41ce54acb78ec139ea52e7922fa6f` | 3 | 22117 tests, 22115 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-2-BUILD.patch` | `PLANE-SPACE-1-SWITCH` | `44bf2ffac..c23c7e352` | `759a6b7b08844056306cff9c38cda65683e100f9` | `4d8992aab572d67fefe8591ec0f70c0c54583bba680c541bfe323bc5362b875b` | 3 | not run yet |
| `PLANE-SPACE-3-TURN.patch` | `PLANE-SPACE-2-BUILD` | `c23c7e352..e16b6aee6` | `c486077da8f794a530622f881471ec7cdf927b6b` | `87732ed492aa0fbe60af17a8ed09d5231f3ea37aa7d2bd24ec2346dd5085c3fa` | 2 | not run yet |
| `PLANE-SPACE-4-FIT.patch` | `PLANE-SPACE-3-TURN` | `e16b6aee6..eee58c04d` | `511fc23b76fcc9c8681ded07ce6d6d2dbff5797f` | `f94f27a7e0a46aec00ab2d0c25bf101a3e6a92ed058c912483889a7acea1d272` | 3 | not run yet |
| `PLANE-SPACE-5-TEACHER.patch` | `PLANE-SPACE-4-FIT` | `eee58c04d..daba40ced`, `316eb9972`, `8b26c224a`, and the ledger records keyed against patch 4 | `e59343d70e877da29fb21a9a796aa66fddab13f1` | `054207acbb4a20b38760ca0d7a8a4901403bad9ffd74af58e9ae918cb3753f08` | 5 | not run yet |
| `PLANE-SPACE-6-SERVER.patch` | `PLANE-SPACE-5-TEACHER` | `62513438b..73d75c1fd` | `c06e98bb262745032fde56d2d35f851859ca02c8` | `473d4feb0dd43384450aa1f0011ace7e10781d8196085507f251b481d86c8327` | 3 | not run yet |
| `PLANE-SPACE-7-LESSON.patch` | `PLANE-SPACE-6-SERVER`, then the content fixes lane's `SYSTEMS-3X3-LESSON.patch` (sha256 `968f4b89dca55ff7c1371e2fb6d2e2e3de7e9bd57d43cc376578953981a27d70`) | the lesson's changes between `daba40ced` and `b973e444f`, as one commit | `622f38f11b4334b1261e0ca0b5e1cc93535dcde3` | `30e6a04540d256c76d2ec334260a784fbd38b9aa79c5b7758e368e1a5f8cf5cf` | 1 | not run yet |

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

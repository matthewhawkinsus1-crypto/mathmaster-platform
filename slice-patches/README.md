# Plane Space: the patches

Lane `claude/lane-build-plane-space`. Six patches, each made with `git format-patch` and meant to be applied in this order with `git am`, the first onto main at the base below. Nothing here is merged or deployed. The switch `PLANE_SPACE` ships off in every one of them.

How each was cut: `git format-patch --stdout <base>..<last commit> -- . ':!slice-patches' ':!docs/handoffs'`, so this folder and the lane's handoff page are not inside any patch. "Tree after" is `git rev-parse 'HEAD^{tree}'` after `git am` of the patches so far in a fresh worktree of the base; it is also the tree of the patch's last commit on the branch.

| Patch | Applies onto | Last commit on the branch | Tree after | sha256 of the file | Commits | Full platform suite on that tree |
|---|---|---|---|---|---|---|
| `PLANE-SPACE-1-SWITCH.patch` | main `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` | `44bf2ffac3cc1dec7b088f35ef34fd4c67df63e7` | `e8efa1fd451f36cc603946b3c32e532d391bafce` | `ac8ac5406d41c424407f1dfae4db536bc5e41ce54acb78ec139ea52e7922fa6f` | 3 | not run yet |
| `PLANE-SPACE-2-BUILD.patch` | `PLANE-SPACE-1-SWITCH` (`44bf2ffac3cc`) | `c23c7e35273332576005bb2d75d872945b1c72d8` | `759a6b7b08844056306cff9c38cda65683e100f9` | `4d8992aab572d67fefe8591ec0f70c0c54583bba680c541bfe323bc5362b875b` | 3 | not run yet |
| `PLANE-SPACE-3-TURN.patch` | `PLANE-SPACE-2-BUILD` (`c23c7e352733`) | `e16b6aee60127c50f9d87a48e78382a3b7056177` | `c486077da8f794a530622f881471ec7cdf927b6b` | `87732ed492aa0fbe60af17a8ed09d5231f3ea37aa7d2bd24ec2346dd5085c3fa` | 2 | not run yet |
| `PLANE-SPACE-4-FIT.patch` | `PLANE-SPACE-3-TURN` (`e16b6aee6012`) | `eee58c04d94d5cbb2881e4520a20611387a4be62` | `511fc23b76fcc9c8681ded07ce6d6d2dbff5797f` | `f94f27a7e0a46aec00ab2d0c25bf101a3e6a92ed058c912483889a7acea1d272` | 3 | not run yet |
| `PLANE-SPACE-5-TEACHER.patch` | `PLANE-SPACE-4-FIT` (`eee58c04d94d`) | `daba40ced2868b48daeae63e8667cba09be86dcc` | `5f6308fc732a1a93bba09895a6a5f7be3267dea3` | `a37e5df0a2ffff5f4dd304a9ee0f3d2d25e84c245b167af06b7f5fdef3e23ad2` | 2 | not run yet |
| `PLANE-SPACE-6-LESSON.patch` | `PLANE-SPACE-5-TEACHER` (`daba40ced286`) | `62513438bb742f8d923421b1542eeb0d447f1a72` | `dfdf91e15c2a121e68b47eaad70a454455c87a75` | `100538af75f72d6e08307b2fa2d14fc451640ffe5c7ea62255bfeecedea0c76b` | 2 | not run yet |

What each one is:

- **PLANE-SPACE-1-SWITCH**: The switch (off) and the tool's registration in every registry, each behind the switch.
- **PLANE-SPACE-2-BUILD**: "Build it": the student tilts and slides three planes; the browser sends twelve whole numbers; the server works out how the planes meet in exact whole-number arithmetic and marks it.
- **PLANE-SPACE-3-TURN**: "Turn the planes": the browser sends the list of moves; the server replays them on its own copy of the system, refuses a move that is not legal, and checks the last form.
- **PLANE-SPACE-4-FIT**: Fits 1366 by 768 with the app's own bars; the contrast themes and forced colours; reduced motion; sound (off unless turned on); the browser check that holds all of it.
- **PLANE-SPACE-5-TEACHER**: Teacher side: a lesson question's `planeSpace` block is compiled to the tool; Pre-Flight blocks an item that cannot be given; the teacher's preview says how it is marked; View Student Work shows the equations built and every move.
- **PLANE-SPACE-6-LESSON**: Content only: the Algebra II lesson "3×3 Systems: Planes & Elimination". Two plane questions carry a `planeSpace` block; the other two keep their four options with the right one moved off first place.

To check a file: `sha256sum slice-patches/<name>.patch`. To check the trees: in a fresh worktree of the base, `git am` the files in order and read `git rev-parse 'HEAD^{tree}'` after each.

The gates each patch passed, with exact counts, what was not checked, and the polish notes are in `docs/handoffs/lanes/build-plane-space.md`.

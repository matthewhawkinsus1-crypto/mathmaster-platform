# Track 14: two pieces, both switched off

They go on the launch line's tip `ad2e1ba374aa` with trial 02 to 60 of `slice-patches/launch-trial-other-side/` (without 01, already on the line, and the pair 26 and 27): tree `49ded93b210f`. In this order, `git apply --index`.

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| `01-ONE-EXAMPLE-FOR-EVERYONE.patch` | `75c3fcdc6c224dcb613cb08db7c6f7e335e696f70da7359177ab0dce9d1c251a` | `49ded93b210f` | `ce9bb835aeec` |
| `02-OWNER-GATED-EXAMPLES-KEEP-CLEAR.patch` | `896e1bfd6e5fcd2ecbc4b6aca10c18958a705a7aa362657ae1713f7507c6149b` | `ce9bb835aeec` | `70dc9d2f2c0a` |

**01**, switch `NOTES_FIXED_EXAMPLE`. What it is, the counts, the line the integrator would add, and the proposal to choose once and save: `docs/plans/2026-12-30-same-numbers-for-watch-it.md`, in the patch.

**02**, switch `EXAMPLES_KEEP_CLEAR`. **OWNER-GATED, NOT APPLIED.** On, a worked example is never one of the student's own questions. It needs 01 under it. It touches `src/QuestionEngine.jsx` (one import, the `similarExample` memo) and `src/app/student/assignmentWorkspaceView.jsx` (one import, one block). Anything more: detail with the owner.

Neither has a server function, a rule, an index or a stored record. `e75443871e21`, an earlier 01, is void.

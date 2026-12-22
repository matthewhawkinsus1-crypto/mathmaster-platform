# Patches from the content fixes lane

Each patch is a plain `git diff --binary`: apply it with `git apply --index` on the base named here. The tree is what you should have afterwards.

| Patch | Base | Commit in my checkout | Tree | sha256 | Delivery note |
|---|---|---|---|---|---|
| `CONTENT-FIXES-1-LESSON-MARKING.patch` | main `4d3a1e29f` | `5b504088a` | `511a8a15c` | `5631867f97b1576450f8c7248f3c1363917a1fa908998b59e1c60bbc49a5a481` | `docs/plans/content-fixes-1-marking.md` |
| `CONTENT-FIXES-1-PATH-MARKING.patch` | `CONTENT-FIXES-1-LESSON-MARKING` (`5b504088a`) | `3a3e79b3e` | `347418972` | `6be120570aeca624cfcac29f6f476484adabfdb6ebbf440c7481b837a06e6087` | `docs/plans/content-fixes-1-path-marking.md` |
| `CONTENT-FIXES-1B-GRAPH-ESTIMATES.patch` | `CONTENT-FIXES-1-PATH-MARKING` (`3a3e79b3e`) | `d53583fbf` | `7572a17ad` | `98900d42b918de93ea77188a55d892ff58a9e51f4387d1b0b8ce704f06615e9e` | `docs/plans/content-fixes-1b-graph-estimates.md` |
| `CONTENT-FIXES-2-COURSE.patch` | `CONTENT-FIXES-1B-GRAPH-ESTIMATES` (`d53583fbf`) | `cd85b1aa2` | `9a4e568d9` | `70b131577ec053eb414b114cf1948e99a8af7bb05583d70e3073c205745c4f5e` | `docs/plans/content-fixes-2-course.md` |
| `SYSTEMS-3X3-LESSON.patch` | main `32a5b9bb4` | `d5181292f` | `1b973d894` | `968f4b89dca55ff7c1371e2fb6d2e2e3de7e9bd57d43cc376578953981a27d70` | `docs/plans/systems-3x3-lesson.md` |
| `LESSON-FILES-NO-DISTRICT-NAME.patch` | `SYSTEMS-3X3-LESSON` (`d5181292f`); it also applies on main alone | `642956b13` | `77235d645` | `33f5b29051bcf1349d39b6fe309d8a98139a955a36bff7468b7971c3cf83f95a` | `docs/plans/lesson-files-no-district-name.md` |

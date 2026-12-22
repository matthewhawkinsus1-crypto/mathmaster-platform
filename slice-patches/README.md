# Patches from the content fixes lane

Each patch is a plain `git diff --binary`: apply it with `git apply --index` on the base named here. The tree is what you should have afterwards.

| Patch | Base | Commit in my checkout | Tree | sha256 | Delivery note |
|---|---|---|---|---|---|
| `CONTENT-FIXES-1-LESSON-MARKING.patch` | main `4d3a1e29f` | `5b504088a` | `511a8a15c` | `5631867f97b1576450f8c7248f3c1363917a1fa908998b59e1c60bbc49a5a481` | `docs/plans/content-fixes-1-marking.md` |
| `CONTENT-FIXES-1-PATH-MARKING.patch` | `CONTENT-FIXES-1-LESSON-MARKING` (`5b504088a`) | `3a3e79b3e` | `347418972` | `6be120570aeca624cfcac29f6f476484adabfdb6ebbf440c7481b837a06e6087` | `docs/plans/content-fixes-1-path-marking.md` |
| `CONTENT-FIXES-1B-GRAPH-ESTIMATES.patch` | `CONTENT-FIXES-1-PATH-MARKING` (`3a3e79b3e`) | `d53583fbf` | `7572a17ad` | `98900d42b918de93ea77188a55d892ff58a9e51f4387d1b0b8ce704f06615e9e` | `docs/plans/content-fixes-1b-graph-estimates.md` |

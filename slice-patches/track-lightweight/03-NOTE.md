# 03: no module of the app waits as it loads (tests only)

`03-no-top-level-await-TESTS-ONLY.patch`, sha256 `eb2c59e98655aebe1bcb2ff2633b79a50ffdf4e4f6f2da702d305f3ffe160eeb`. On top of 02 (tree `0506440c165d`); end tree **`1e8ef2215cbe7e37db60179bd9db7c1aa4dda33f`**. One new file, `tests/platform/noTopLevelAwait.test.mjs`. Claimed by the lanes lead, 30 December 2026, from audit three's suggestion. The three numbers do not change.

**Why.** With the first load joined, a module that waits as it loads (an `await` outside every function) for an `import()` can be in the very file that `import()` needs. Neither ends, and the page stays blank with no error. A browser harness met this (`02-NOTE.md`); the app has no such module today, and nothing would have said so if it gained one.

**What it does.** Reads every `.js`, `.jsx` and `.mjs` file of `src/` and `functions/shared/` (2,445) with the parser other platform tests use, and fails with the file and the line. About a second.

**Shown to go red.** An `await import()` planted in a file of `src/platform/`, in `src/TeacherHome.jsx` and in a file of `functions/shared/`: each red, with its file and line. The same inside a function: green. Each of the test's six rules broken in turn: red.

**What it does not cover: packages in `node_modules`.**

## Offered to the integrator, not built here

The same parse over the built files, inside `scripts/check-first-load-budget.mjs`, would cover packages too: that check already has the finished build before it, and it is the integrator's file. Read once by hand, the 649 built files of `d311dd4e0283` hold none.

## Suite

On `1e8ef2215cbe`: 25,339 tests (two more than 02, the new file), 25,337 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165; lint, the Firebase build and the first-load budget exit 0. **Audit three: TAKE**, 30 December 2026.

# setup-playwright-packages-cache.patch

From lane `claude/lane-ci-repair`, 23 December 2026, for the integrator's job on the checks
queue. The measurements behind it are in `docs/audits/2026-12-23-ci-queue.md`, which the patch
also adds to main. **It changes the shared setup action (`.github/actions/setup/action.yml`),
so it reaches main only as a pull request the integrator opens on the owner's yes.** Nothing
here is applied to main.

| | |
| --- | --- |
| Base commit | `dc8f618d28a3abd9c4eacbcfd8cffc52409ca311` (main) |
| Tree after | `3ee8c1aa4306cc61748a163be00d2848c55d4dc8` |
| sha256 of the patch | `f1a34f8ec85a82f984db4fe87d67743115713ba0148850eee1a08aab73c04aac` |

```
sha256sum slice-patches/setup-playwright-packages-cache.patch
git checkout dc8f618d28a3abd9c4eacbcfd8cffc52409ca311
git apply --index slice-patches/setup-playwright-packages-cache.patch
git write-tree          # 3ee8c1aa4306cc61748a163be00d2848c55d4dc8
```

## What it saves

Every job that drives a browser adds Playwright on top of the locked dependencies with
`npm install --no-save playwright@1.55.0`. In 14 such jobs picked at random from the last two
days that one step took 15.5 to 25.6 s, mean 20.3 s. It adds two packages, 12.5 MB.

With the patch those two packages come from the Actions cache. On real files here, the step
then takes 0.15 s. 77 jobs of a full run do it, 7,225 jobs in the 49.6 hours measured.

**About 24 runner-minutes of every full run (2.8%), about 2,230 over the two days**
(estimated: 18.5 s a job, allowing 1.5 s for the restore and the check). CI is at its ceiling
of 40 jobs 57% of the time, so a runner-minute saved is a minute off the line.

No test is dropped, skipped or changed, and no check is loosened.

## What it changes

- `.github/actions/setup/action.yml`: before the install, restore `node_modules/playwright`,
  `node_modules/playwright-core` and their two commands in `node_modules/.bin` under the key
  `playwright-modules-1.55.0-` + the key `node_modules` already has (package.json, the lockfile,
  the exact Node, the OS image, the architecture). Exact key only.
  The step then uses the restored copy **only if** both packages are at exactly 1.55.0 and both
  commands can be run; anything else is removed and npm installs as today.
  `scripts/check-lockfile-install.mjs` ends the step on both paths and its result is the step's.
  On a miss the packages are saved after the step passed.
- `tests/platform/ciDependencyCache.test.mjs`: 5 new tests (12 in the file). Two read the
  action; three run the step's own script on real trees with a stand-in npm.
- `docs/audits/2026-12-23-ci-queue.md`: the measurements.

## Why it is safe

- **What the install changes, measured.** A clean `npm ci` of the lockfile, then the install,
  then a recursive compare: it adds exactly those four paths and rewrites
  `node_modules/.package-lock.json` (npm's private index). Nothing else moves.
- **Restored against installed, measured.** The four paths put back by `tar` onto a clean
  `npm ci`: the tree differs from an installed one only in that index file. `npx playwright
  --version` says 1.55.0 and `import('playwright')` loads. No later step in any workflow runs
  an npm command that reads the index.
- **A wrong copy cannot be used.** Another version of either package, a missing package or a
  missing command: removed, and npm installs. Run on real files with real npm: a copy marked
  1.54.0 with a stray file came out as 1.55.0 without the file, identical to an installed tree.
- **A miss is today's behaviour**, to the command. The existing rule that every install line
  ends with the lockfile check (`ciLockfileInstall.test.mjs`) still holds, unchanged.
- **A failed step saves nothing**: the save has no `always()`.

One thing to know: the first run on main after it lands saves nothing (it fills the cache), and
a pull request's own first run fills a copy only it can read. From main's first run on, every
branch reads main's.

## Checks run

| Check | Result |
| --- | --- |
| `ciDependencyCache.test.mjs` | 12 of 12 |
| The seven test files that read the setup action, and `ciPlan.test.mjs` | pass (71 tests), on main `dc8f618d2` with the patch |
| Planted faults in the action | 22, each red. One was green on the first cut of the tests (dropping the removal of a rejected copy); the test now plants a stray file and requires it gone |
| The step's script on real files: cache hit, miss, stale copy | as above; npm not called on a hit |
| The action parses as YAML | 15 steps |
| `npm run lint` | passed |

**Not run:** the action on a GitHub runner (the restore time there is an estimate), the whole
platform suite, any browser driver.

## Also measured and not cut

Telling Node to run four test files at once in the platform-test jobs, where it runs three.
Timed here: three at once 536, 591, 697 s; four at once 564, 566 s. No reliable gain, so no
patch.

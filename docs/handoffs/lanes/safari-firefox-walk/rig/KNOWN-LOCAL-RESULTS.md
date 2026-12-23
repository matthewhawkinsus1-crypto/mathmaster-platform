# Known local results: checks that go red in this kind of container and pass on CI

You may cite a row instead of proving it again, **if your failure is exactly the one described**: the same check, the same message, and nothing else red in it. Add a row only with your own proof: that it fails on `main` alone here, and that CI passed it.

## Main alone, by commit

**`c9734b4b6bbe` (23 December, 10:08 UTC, the base now): no result yet.** CI's own run is `51305968648`; it had not started at 10:20 UTC. **Do not cite it until this line says it finished.** `ci.mjs` is running every browser job on this commit here, on UTC: the journeys first, then accessibility and theme, then the rest. What the rows below say was seen on `2e9ff54b9927` or older, as each row says, and not yet on this commit.

`main` at `2e9ff54b9927`: CI run `51261092933`, 101 jobs passed, 0 failed, 3 skipped. The three are nightly jobs of `student-teacher-journeys.yml` (`teacher-nightly-warmup`, `teacher-nightly-held-recovery`, `teacher-nightly-endurance`), which no pull request or push runs. That is the main-alone leg for a patch cut on that commit.

## Red here, green on CI

| Check | The failure, exactly | Why, and the proof |
|---|---|---|
| `node tests/browser/graphFeatureRushGame.mjs`, scenario `inequality-phones` only | `rush-qa-phones-s02 (phone360): no prompt of one line and one of two came`, every item `"lines":1` | The check needs one prompt that wraps to two lines at 360 px. Here none does, probably a font difference (not proved). Failed three times of three here on the source of `main` `5f52032`, once with plain Playwright and no rig file. The nightly passed on `main` `c874fbe1d` |
| `node tests/browser/secureExamNavigation.mjs`, `backtrackJourney` only, chromebook and phone | `page.setViewportSize: Protocol error (Browser.setWindowBounds): To resize minimized/maximized/fullscreen window, restore it to normal state first.` | The browser refuses the resize; the app is not asked anything. CI uses Playwright 1.55.0 with its own Chromium, the container a newer pair. Failed three times of three here on the source of `main` `5f52032`, once with plain Playwright. CI passed at `e9327740c`. **The steps after the resize did not run here**, so a patch that touches the secure Test's question list needs CI for them |
| `node tests/browser/teamsEmailPage.mjs` and `node tests/browser/teamsReportCardPage.mjs` | Exit 9, with `!!! REACHED` lines and every check of the driver `ok` | Nothing got out. The drivers answer the outside address themselves, inside the browser (`page.route` with `fulfill`), and the rig's block cannot tell that from a real answer. Any other driver that prints `REACHED`: stop, and find out why, before anything else |
| `node tests/browser/forcedColorsSelfTest.mjs`, one case of 46: `math-fixed-colour`, light. It is the first check in all four `forced-colours` jobs of `theme-certification.yml` | `FAIL math-fixed-colour    light  found nothing`, then `math-fixed-colour (light): expected mm-forced-math-colour-kept` | The case plants a formula that keeps its old colour when the contrast theme changes. In the Chromium here (159.0.8154.112) the formula follows the new theme, white to black, so there is no defect to find. CI has Playwright 1.55.0, whose Chromium is 140.0.7339.16, and there the formula stays white. MathLive is the same, 0.110.0. The browser version is the likely cause, not proved: 140 was not run here. Failed three times of three on `main` `2e9ff54b9927`; CI run `51261092933` passed all four jobs. **A real defect of this kind would probably not show here either**, so a patch that touches the colour of formulas needs CI for it. The job's next command, `forcedColorsCertification.mjs`, must still pass: this row does not cover it |
| `tests/platform/testsAffected.test.mjs` (the platform suite, not run by `ci.mjs`) | `over past pull requests, the affected set includes every test changed alongside the code (known gaps named)` | It reads past pull requests from git, and this checkout's history is short: the message under it is `a real sample was checked (38)`, where it wants 100. Red on `main` alone here |

## Not the container's fault, but it looks like it

- **`warmupReopenDraft.mjs`, alone or with `--family`, red through `in.sh`:** an `in.sh` from before 23 December, 09:55 UTC ran drivers on Chicago time. Take the newer rig, or use `ci.mjs`, which was always on UTC. Not a known red: with the clock right it passes.
- **`could not reach the scene`, `secure-exam/start`, `Timeout 180000ms`** (`studentShellLargeText.mjs` and, seen by the top-twenty lane, `contrastReview.mjs`; `accessibilityCertification.mjs` notices and starts its own): the wrong server is on 5199. CI starts `tests/browser/emulator/vite.config.mjs` there for these jobs; the rig's `DRIVERS=1` has the plain server. Use `ci.mjs`, which starts CI's, or give `AUDIT_ORIGIN=http://127.0.0.1:5197`. Not a known red: on `main` `2e9ff54b9927` it passes with CI's server and fails with the plain one, nothing else changed.
- **Memory.** Two jobs at once are safe on 16 GB, if nothing else runs. With more, sound checks fail or pass their time limit. Before you believe a red, run that job again alone.
- **`curl: (22)` or `Connection refused` in a log, before a driver starts,** is CI's own step waiting for its server.
- **`403` from `MetadataLookupWarning`** is the emulator asking whether it runs in the cloud, and being refused.

## The 17 commands first left out of the Chromium control

Every one is in `accessibility-certification.yml` or `theme-certification.yml`: accessibility, contrast, large text, colour alone and forced colours. They were left out for time only: they were not going to be compared between browser engines. 

**Result, on `main` `2e9ff54b9927` alone, with `ci.mjs`, 23 December, 08:17 to 10:05 UTC, three jobs at a time:** 25 of the 29 jobs pass. The other four are the four `forced-colours` jobs, each red by the row above and by nothing else: their second command, `forcedColorsCertification.mjs`, passes in all four. 62 commands ran, 58 passed.

# Known local results: checks that go red in this kind of container and pass on CI

You may cite a row instead of proving it again, **if your failure is exactly the one described**: the same check, the same message, and nothing else red in it. Add a row only with your own proof: that it fails on `main` alone here, and that CI passed it.

## Main alone, by commit

**`45f9341d7e24` (the base now, 24 December): green.** CI run `51573339698`, first attempt, finished 11:56 UTC: 102 jobs passed, 0 failed, the same 3 nightly jobs skipped.

**`96734c77e0d3` (24 December): green.** CI run `51557320966`, first attempt, finished 10:39 UTC: 102 jobs passed, 0 failed, the same 3 nightly jobs skipped.

**`df50a21a8c9c` (24 December): green.** CI run `51521541943`, first attempt, finished 08:10 UTC: 102 jobs passed, 0 failed, the same 3 nightly jobs skipped. The seven mains between it and `d8eef90ed5ac` had their runs cancelled: cite none of them. Run here on it alone, rig `ea9fbd901`, the four jobs that hold CI's new and grown drivers: `teacher-new-view`, `teacher-case-review`, `app-urls`, `pass3-student-journeys`, 27 commands: all pass, no alarm.

**`d8eef90ed5ac` (24 December): green.** CI run `51520892854`, finished 06:54 UTC: 102 jobs passed, 0 failed, the same 3 nightly jobs skipped. Nothing was run on it here but the two older-iPad patches' own tests.

**`60a4f37aa616` (24 December, 02:33 UTC): green.** CI run `51492563184`, first attempt, finished 03:42 UTC: 102 jobs passed, 0 failed, the same 3 nightly jobs skipped. The same browser jobs as `498674247c56`. (`53bbd182c092`, on the way there, has no result: cancelled.)

**`498674247c56` (24 December, 00:53 UTC): green.** CI run `51477178190`, first attempt, finished 02:35 UTC: 102 jobs passed, 0 failed, the same 3 nightly jobs skipped. CI has new browser jobs here (`student-teacher-journeys.yml`, 70 lines more), so a list made on an older `main` does not cover them.

**`bf7f15a47688` and `0a3b8d6fd52d`, on the way there:** `main` passed over both within minutes. The first one's CI run was cancelled; do not cite either.

**`5083a3cd6aac` (23 December, 19:27 UTC): green on the second attempt.** CI run `51418936180`: 101 jobs passed, 0 failed, the same 3 nightly jobs skipped, finished 23:13 UTC. Cite it as "attempt 2". On the first attempt (21:23 UTC) one job was red, and only it and the gate were run again: `Universal Work View Stage 4 Certification / certify (android-landscape)`, one finding of 26 tools (`dataModelingLab`: the state changed when the screen was turned). Red once, green once, on the same code: it comes and goes, and why is not known. If you see it, report it; do not call it known. **All 85 browser jobs were run on this commit here, alone, in CI's fonts, two at a time (finished 24 December, 02:26 UTC): 80 pass, 5 red, all five known:** `teams-family-emails` (the false alarm) and the four `forced-colours` jobs (`forcedColorsSelfTest.mjs` only). `certify (android-landscape)` passed here, once. `newStudentViewSecureTest.mjs` passed too.

**`7ce89961f5ce` (19:13 UTC): no result, and there will be none.** Its CI run `51415983967` was cancelled when `main` moved on.

**`716113f5d045` (18:02 UTC): green.** CI run `51401644596`, finished 19:54 UTC: 101 jobs passed, 0 failed, the same 3 nightly jobs skipped.

**`6cfea1a5890e` (17:09 UTC): green.** CI run `51390600156`, finished 18:35 UTC: 101 jobs passed, 0 failed, the same 3 nightly jobs skipped. No browser job has been run on it here.

**`c31cb695c453` (16:32 UTC): no result, and there will be none.** Its CI run `51382779513` was cancelled when `main` moved on.

**`dc8f618d28a3` (15:09 UTC): green.** CI run `51364901775`, finished 17:09 UTC: 101 jobs passed, 0 failed, the same 3 nightly jobs skipped. Here, in CI's fonts, two at a time, 36 of the 85 browser jobs ran on it and passed; 11 ran on `716113f5d045` and passed.

**`0d0883f236ff` (13:21 UTC): green.** CI run `51342505601`, finished 15:29 UTC: 101 jobs passed, 0 failed, the same 3 nightly jobs skipped. Here only `pass3-secure-screens` has run, plain: it passes, 960 steps, none red.

**`474dd9eef5ed` (13:05 UTC): no result, and there will be none.** Its CI run `51339391574` was cancelled when `main` moved on.

**`480698680928` (12:49 UTC): green.** CI run `51336252151`, finished 14:16 UTC: 101 jobs passed, 0 failed, the same 3 nightly jobs skipped.

**`5e709c6d28ac` (11:21 UTC): no result, and there will be none.** Its CI run `51319766208` was cancelled before it started, when `main` moved on.

**`c9734b4b6bbe` (10:08 UTC): green.** CI run `51305968648`, finished 12:51 UTC: 101 jobs passed, 0 failed, 3 skipped, the same three nightly jobs as below. That is the main-alone leg for a patch cut on that commit. In CI's fonts, 11 of its 85 browser jobs were run here before `main` moved, and passed. The results that follow were drawn in Inter. With `ci.mjs` on UTC, all 21 journeys jobs have run: 20 pass, and `teams-family-emails` is red only by its row below. `pass3-secure-screens` is red only by its row. Accessibility and theme are running, then the rest. What the rows below say was seen on `2e9ff54b9927` or older, as each row says, and not yet on this commit.

`main` at `2e9ff54b9927`: CI run `51261092933`, 101 jobs passed, 0 failed, 3 skipped. The three are nightly jobs of `student-teacher-journeys.yml` (`teacher-nightly-warmup`, `teacher-nightly-held-recovery`, `teacher-nightly-endurance`), which no pull request or push runs. That is the main-alone leg for a patch cut on that commit.

## Red here, green on CI

| Check | The failure, exactly | Why, and the proof |
|---|---|---|
| **On `c9734b4b6bbe` and earlier only; gone from `474dd9eef5ed`**, where the test resizes the page instead of the window. On `0d0883f236ff` alone it passes here in the plain run: if it is red there, it is not this row. `node tests/browser/secureExamNavigation.mjs`, `backtrackJourney` only, chromebook and phone | `page.setViewportSize: Protocol error (Browser.setWindowBounds): To resize minimized/maximized/fullscreen window, restore it to normal state first.` | The browser refuses the resize; the app is not asked anything. CI uses Playwright 1.55.0 with its own Chromium, the container a newer pair. Failed three times of three here on the source of `main` `5f52032`, once with plain Playwright. CI passed at `e9327740c`. The cause is full screen: the exam really puts the window in it, and this browser will not resize it. On `main` `c9734b4b6bbe` alone the driver is red by these two lines and nothing else (912 of its job's steps pass). **`--still-window` covers the rest** (README): there the journey runs to its end at both sizes, 35 steps each instead of 13, no failure in the whole job (956 pass), no console error. A patch may cite both runs together. **It does not cover real full screen**: entering it, being refused it, leaving it with Escape, or what the exam does then. A patch that touches that still needs CI |
| `node tests/browser/teamsEmailPage.mjs` and `node tests/browser/teamsReportCardPage.mjs` (the job `teams-family-emails`) | **Passes on the rig of 24 December and later** (audit three's run, on `60a4f37aa616`). On an older copy of the rig: exit 9, with `!!! REACHED` lines and every check of the driver `ok` | On the older copy nothing got out: the drivers answer the outside address themselves, and that rig could not tell. On the new rig `REACHED` in these two is no longer known: stop, and find out why |
| `node tests/browser/forcedColorsSelfTest.mjs`, one case of 46: `math-fixed-colour`, light. It is the first check in all four `forced-colours` jobs of `theme-certification.yml` | `FAIL math-fixed-colour    light  found nothing`, then `math-fixed-colour (light): expected mm-forced-math-colour-kept` | The case plants a formula that keeps its old colour when the contrast theme changes. In the Chromium here (159.0.8154.112) the formula follows the new theme, white to black, so there is no defect to find. CI has Playwright 1.55.0, whose Chromium is 140.0.7339.16, and there the formula stays white. MathLive is the same, 0.110.0. The browser version is the likely cause, not proved: 140 was not run here. Failed three times of three on `main` `2e9ff54b9927`; CI run `51261092933` passed all four jobs. **A real defect of this kind would probably not show here either**, so a patch that touches the colour of formulas needs CI for it. The job's next command, `forcedColorsCertification.mjs`, must still pass: this row does not cover it |
| `tests/platform/switchLedger.test.mjs`, tests 8 to 13, **when it is run in a sealed network** (not run by `ci.mjs`) | `environment-runner code-sign`, `failed to call MCP server`, `fatal: failed to write commit object` | The test makes commits in throwaway repositories. This container signs every commit through a local service, and the sealed network cuts that off. Red on `main` `5e709c6d28ac` alone, 6 of 14. With `GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=commit.gpgsign GIT_CONFIG_VALUE_0=false` before that one command, which is how CI's git is, 14 of 14 pass. Never use that for your own commits. Not a red to cite: run it so and it passes |
| `tests/platform/testsAffected.test.mjs` (the platform suite, not run by `ci.mjs`) | `over past pull requests, the affected set includes every test changed alongside the code (known gaps named)` | It reads past pull requests from git, and this checkout's history is short: the message under it is `a real sample was checked (38)`, where it wants 100. Red on `main` alone here |

## Red by chance, on `main` too

| Check | What is known |
|---|---|
| `newStudentViewSecureTest.mjs`, `a course Test at 1366: trying every way out is as many integrity events as today` | Seen by the third audit lane, not by me: on `main` `dc8f618d28a3` alone, nothing beside it, two red in three runs, the extra count once on each side. A red at this one check says nothing about a patch: run it again on `main` alone and report both |
| **On `main` until pull request #961 lands:** `secureExamNavigation.mjs` (the job `pass3-secure-screens`), the step journey, `the record keeps the points beside the answers` | Seen by the student screens lane, not by me: red about 1 run in 10, on `main` `96734c77e0d3` alone as on its own tree, ten runs of each, rig `ea9fbd901`. When a step is complete the answer box takes the cursor, so what is typed next does not reach the step. #961 cures it. If you meet it, run it again once and say which run was red. Source: `polish-student-screens.md` on `claude/lane-polish-student-screens`. Here, on `45f9341d7e24` in Chromium, one run: green |
| `afterLastMiss.mjs` (the job `pass3-student-screens-2`), `phone factorings: wrong answers are marked ✗`, with nothing between the commas | On `main` `45f9341d7e24` alone, Chromium, rig `ea9fbd901`: red once, green when the job ran again. By reading: the driver looks 400 ms after it presses the button, whatever the page is doing; another job ran beside it. CI is green there |

## Not the container's fault, but it looks like it

- **Fonts: `graphFeatureRushGame.mjs`, `inequality-phones`, `no prompt of one line and one of two came`.** This was a row above until 23 December; it is cured. The container draws the app's text in Inter. CI draws `system-ui` in DejaVu Sans, which is wider, and `"Segoe UI", sans-serif` in Liberation Sans, which is narrower (table in the README). `ci.mjs` now draws in CI's fonts (the checkout's own `tests/browser/support/ciFonts.conf`) and the whole job passes on `main` `c9734b4b6bbe`. **A layout result drawn in Inter says little about CI, in either direction.** Run it again with the newer runner.
- **`warmupReopenDraft.mjs`, alone or with `--family`, red through `in.sh`:** an `in.sh` from before 23 December, 09:55 UTC ran drivers on Chicago time. Take the newer rig, or use `ci.mjs`, which was always on UTC. Not a known red: with the clock right it passes.
- **`could not reach the scene`, `secure-exam/start`, `Timeout 180000ms`** (`studentShellLargeText.mjs` and, seen by the top-twenty lane, `contrastReview.mjs`; `accessibilityCertification.mjs` notices and starts its own): the wrong server is on 5199. CI starts `tests/browser/emulator/vite.config.mjs` there for these jobs; the rig's `DRIVERS=1` has the plain server. Use `ci.mjs`, which starts CI's, or give `AUDIT_ORIGIN=http://127.0.0.1:5197`. Not a known red: on `main` `2e9ff54b9927` it passes with CI's server and fails with the plain one, nothing else changed.
- **`page.goto: Timeout 8000ms exceeded` on a driver's first page** (`afterLastMiss`, `unansweredChoiceGates` and others with an 8 second limit): the dev server was cold and the machine busy. The rig now warms the server first (README). If it still comes, look at what else is running, and run the driver again alone: red alone with a line `[rig] warmed` before it is a real red. A page that opens and then fails a check is never this.
- **Formulas in another size, or `403` on `/@fs/…/mathlive/fonts/`:** `node_modules` is a link in that checkout, and the dev server refuses the math fonts. Not a finding about the app. See "The math fonts" in the README.
- **Page errors, screens that do not open or a page that reloads, with two jobs at once, on a rig before 23 December, 17:00 UTC:** the jobs shared the harnesses' build caches (`node_modules/.vite-*`). If one of them prepared other packages than the other, the other's screens could not load. Run that red again on the newer rig. Two jobs of one checkout prepare the same packages, and there nothing went wrong when I tried.
- **`Cannot read properties of null (reading 'useState')`:** look for `node_modules/node_modules`, a link to itself. The newer rig refuses to start with one.
- **Memory.** Two jobs at once are safe on 16 GB, if nothing else runs. With more, sound checks fail or pass their time limit. Before you believe a red, run that job again alone.
- **`curl: (22)` or `Connection refused` in a log, before a driver starts,** is CI's own step waiting for its server.
- **`403` from `MetadataLookupWarning`** is the emulator asking whether it runs in the cloud, and being refused.

## The 17 commands first left out of the Chromium control

Every one is in `accessibility-certification.yml` or `theme-certification.yml`: accessibility, contrast, large text, colour alone and forced colours. They were left out for time only: they were not going to be compared between browser engines. 

**Result, on `main` `2e9ff54b9927` alone, with `ci.mjs`, 23 December, 08:17 to 10:05 UTC, three jobs at a time:** 25 of the 29 jobs pass. The other four are the four `forced-colours` jobs, each red by the row above and by nothing else: their second command, `forcedColorsCertification.mjs`, passes in all four. 62 commands ran, 58 passed.

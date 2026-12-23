# browser-driver-page-trail.patch

From lane `claude/lane-ci-repair`, 23 December 2026, at the integrator's ask. Tests only: nothing
under `src/` or `functions/` changes, so nothing a student or teacher runs changes and the switch
ledger has nothing to box. Nothing here is applied to main.

| | |
| --- | --- |
| Base commit | `870b3d78159bfaa05668ed6b359b1c62bd8dcd85` (main, the merge of #916) |
| Base tree | `64b45191617c53c610fdcbb725f955742aa3b40b` |
| Tree after | `ca022381162c906f4aa42f79ffe9dbdac2948825` |
| sha256 of the patch | `33ebcaef0c61f5da30bfb347deba145b44f2d9f90a638ab93a77719c24c53ad3` |

Apply and check:

```
sha256sum slice-patches/browser-driver-page-trail.patch
git checkout 870b3d78159bfaa05668ed6b359b1c62bd8dcd85
git apply --index slice-patches/browser-driver-page-trail.patch
git write-tree          # ca022381162c906f4aa42f79ffe9dbdac2948825
```

## Why

Two one-off failures on 22 December could not be explained from their logs
(`docs/handoffs/lanes/ci-repair.md`, section 4):

- #901, graph feature rush: the console said "400 (Bad Request)" and not which request.
- #914, every question renders: Playwright said "Execution context was destroyed, most likely
  because of a navigation" and not where the page went.

## What it does

- **`tests/browser/support/pageTrail.mjs`** (new). Watches a page for every response with status
  400 or more, every request that failed outright, and every navigation of the page itself. An
  address is kept as origin and path only; the query and fragment are dropped. Each list is
  capped at 40 and counts what the cap hides. It decides nothing.
- **`tests/browser/graphFeatureRushGame.mjs`**. Each page is watched from before it loads. A
  "console errors on …" finding now ends with the failed requests since the scenario began, for
  example `— failed requests: 400 POST http://127.0.0.1:8182/google.firestore.v1.Firestore/Listen/channel`.
  Requests to the outside world, which this driver blocks on purpose, are not listed.
- **`tests/browser/everyQuestionRenders.mjs`**. Each page is watched; each question starts its
  own trace. When the driver cannot render a question, the finding's text says where the page
  navigated and what it was refused, and the finding in `findings.json` carries a `trace`:
  navigations and failed requests, each with milliseconds since the question was asked for.
- **`tests/platform/browserDriverPageTrail.test.mjs`** (new), 11 tests.

What does not change: which things are findings. A 400 is excused by the same late-batch rule as
before; a question the driver cannot render still fails the job, with no retry. The only
behaviour added to a run is a 0.4 s wait after such an error, before the trail is read.

"Trace" here is this list, not a Playwright trace file. A Playwright trace of every question
would record 2,032 screens to keep one; this costs nothing on a passing run.

## One thing found while checking

In a real Chromium, the reload's own event reaches the driver after the error it causes: it was
not in the list when the error was caught, and was there within 300 ms, three runs of three. So
the driver waits 0.4 s before it reads the trail. Without that wait the trace would have been
empty in exactly the case it is for.

## Checks run, on a worktree of the base with the patch applied

| Check | Result |
| --- | --- |
| Patch applies to a pristine base | yes; tree `ca0223811…` |
| The new tests | 11 of 11 |
| Mutations | 11 planted faults (7 in the helper, 4 in the drivers' wiring), each turned at least one test red |
| The helper in a real Chromium, against a local server | a 400 and a reload both reproduced with the exact messages from #901 and #914; the note named the request and the navigation |
| `everyQuestionRenders.mjs --serve --only T2_L1_Solving_Systems_by_Graphing_Honors` | 38 questions, 152 screens, 0 findings (the lesson of #914's question) |
| `graphFeatureRushGame.mjs`, scenarios `correct-count-devices` and `teacher-practice`, on the Firestore emulator | no findings (the scenario of #901's failure) |
| `npm run lint` | passed |
| Tests that read these drivers or their helpers (426) | all pass |
| `node scripts/switch-ledger.mjs` | exit 0, nothing to box |
| `npm run test:platform` | 22,120 tests: 22,116 pass, 3 skipped, 1 fail. The failure is `testsAffected` "over past pull requests…", which fails the same on an untouched base in this shallow clone; not this patch. |
| Tool tests (`tests/tools/*.test.mjs`) | 2,029 tests, none failed (1 skipped) |

Not run: the other rush scenarios and the full every-question sample with the patch; the browser
workflows in CI. Neither failure has been reproduced, so the patch has not yet named a real one.

Not covered: the other browser drivers (line graph, journeys, accessibility). They can take the
same helper in two lines each; these two are the ones that failed.

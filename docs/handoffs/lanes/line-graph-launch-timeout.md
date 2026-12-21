# Lane: line-graph-launch-timeout

Branch `claude/lane-line-graph-launch-timeout`. The job: find the root cause of the recurring
`npm run test:line-graph-launch:emulator` failure, and fix it in the test only if it is the test's fault.

**Result: root cause NOT established.** The failure is not the test's wait budget, I found no race in the
test, and the server did write the finish. What is left is a delivery lost between the Firestore emulator
and one or more simulated screens. The CI log is silent on which screens and why. The patch is
**diagnostics only**: same wait, same condition, same 25 s. When the wait expires, it now says which screens
had not finished, what each showed, and what the server held, so the next sighting tells the three causes
apart.

## The failure

Test 2, "Graph the Line Classic, 35 students …", failed with `timed out after 25000 ms: classic: finished on
every screen, with its final standings` (`waitUntil` from `assertFinished`, from the test body). Pull
request #867, head b0761547865e, run 50839093463, job 156907881830, 21 December 2026. Sprint, Rush and the
report passed in the same run.

From that job's log:

- `duration_ms: 52780.282629` for Classic. The 25 s wait started about 27.8 s in. A passing CI Classic takes
  27.6 to 29.9 s in total (jobs 156188060826 and 156192367098 on 20 Dec), so everything up to the finish ran
  at normal speed. The runner was not slow.
- The `[line-launch]` report line printed Classic's three rounds: 35 answered, 32 correct, 18 first try,
  9 on the common mistake, and `closeAfterLastAnswerMs` of 1223, 1227 and 1224. So every round closed by the
  console's rule and every reveal was correct. The run broke only at the finish.
- The step has no JSON `ERROR` line from the functions logger. A failed final-standings write
  (`liveChallenge.standings.exact.failed`) or failed finish effects (`liveChallenge.finalization.effects.failed`)
  would print one into this log. I checked that such a line does reach the TAP output.
- The step has no `@firebase/firestore` warning or assertion. Both client failures described below log
  loudly, and both reach CI logs (one is quoted below from a CI log).
- The message names no screen. The label was a fixed string.

## What the finish needs, against 25 s

`finishLiveChallenge` → `finalizeLiveChallengeMatch` commits, in **one transaction**, the room's
`status: 'finished'` and the `standings/current` snapshot of kind `final`, built from the match result
(`writeExactStandingsProjection`, source `finish`). It returns only after that commit and after
`runLiveChallengeFinalizationEffects`. So once the test calls `waitUntil`, the server already holds both
things the predicate waits for. A screen needs one room delivery and one standings delivery. Measured here
after the call returned: **1 to 16 ms** for all 35 screens, on every one of 77 runs. The budget is about
0.02 s of the 25 s. Raising the number would not make honest work fit. It would only wait longer for a
delivery that is not coming.

## What was ruled out, and how

- **(a) Too little time.** See the budget above. The CI run was at normal pace up to the finish.
- **(b) A race in the test.** The predicate reads each screen's current state on every poll, so it cannot
  miss an event that already happened. The state it waits for cannot be legitimately replaced:
  - `projectionMayReplace` refuses anything over a `final` snapshot;
  - `publishLiveStandingsSnapshot` checks that again inside the transaction that writes;
  - on the device, `acceptChallengeSnapshot` never lets an older or jittered room snapshot win over
    `finished` (same round and version, and `finished` is the last phase).

  A provoked race found nothing either: 24 runs fired the finish 0, 50, 150, 200, 300 and 400 ms after round 3
  closed, while all 35 screens were re-attaching their standings listeners (they pause in an open round). All
  were final within 10 ms.
- **(c) A product fault.** The finish is atomic and returns only after it commits. Its failure paths log
  errors that reach the log, and the CI log has none. Nothing shows a finish that reached the server but
  not the screens because of product code, a lost write, or a close that depends on a client. Breaking the
  finish on purpose (mutation M1 below) shows what a product fault looks like in the new message, so the
  next sighting can be checked against it.

## What does happen: a screen's Listen stream is lost (evidence, not proof for 21 Dec)

- **CI, 20 Dec, the sibling suite.** Run 50569937435, job 156039385881, "Live Challenge launch at class
  scale": the same 25 s timeout ("round 2: still waiting on lc-c35-s32"). That device's room was still on
  round 0 while the server was on round 1. Thirty-one seconds before the failure, the log has:
  `@firebase/firestore: GrpcConnection RPC 'Listen' stream … error. Code: 8 … RESOURCE_EXHAUSTED: Received
  message larger than max (1970168680 vs 17825792)`. A frame length of about 2 GB is garbage: the stream was
  corrupted. The client then logs `Using maximum backoff delay` and waits about 60 s before it listens
  again, so that screen is deaf for longer than any wait in these suites.
- **Here, under load.** The same error (`3524332235 vs 17825792`) hit once in 24 Classic runs with three
  suites at once on 4 cores. That screen missed a round's open, and Classic failed its quiet-round check.
  Separately, one run hit `FIRESTORE (12.17.0) INTERNAL ASSERTION FAILED: Unexpected state (ID: ca9)
  {"pendingResponses":-1}` in a device's watch stream, and its Sprint hung until the 240 s test timeout.
- **But not on 21 Dec.** The failing line-graph step logs neither error, so I cannot tie the sighting to
  this mechanism. A silent variant is possible: a watch target whose add or remove is never answered stays
  "pending", and the client raises nothing for it (`targetDataForActiveTarget` returns null while
  `isPending`). I instrumented the SDK in a scratch run (restored afterwards; nothing of it is committed). In
  16 runs, no target was left pending during play. The only hits were clients being shut down at the end of
  a test.

## Run counts (this container: 4 cores; CI's private-repo `ubuntu-24.04` runner is likely 2 vCPU)

| Setting | Classic runs | Classic failures | Finish timeouts |
| --- | --- | --- | --- |
| Whole suite, alone (baseline and diagnostic copy) | 2 | 0 | 0 |
| Whole suite, 3 at once on 4 cores | 9 | 0 | 0 (one Sprint hung on the `ca9` assertion) |
| Classic only, 3 at once | 24 | 1 (quiet-round check, after `RESOURCE_EXHAUSTED`) | 0 |
| Whole suite beside 3 busy-loop CPU hogs | 3 | 0 | 0 |
| Finish fired 0 to 400 ms after round 3 closed, 2 at once | 24 | 0 | 0 |
| Whole suite pinned to 2 cores (`taskset`, so 2 farm workers), 2 at once | 16 | 0 | 0 |
| **Total** | **78** | **1** | **0** |

Another lane's three local runs were green too. The 21 Dec failure did not reproduce.

## The patch

`slice-patches/LINE-GRAPH-LAUNCH-TIMEOUT.patch` changes one file,
`tests/integration/lineGraphLaunch/lineGraphLaunchCertification.test.mjs`:

- **Base:** main `f95d1ea51fb5c71b5d823672e8fb8317284ff867` (base tree
  `2a3987a9273ef912032446c9726c34f8ea34f098`). It also applies unchanged on `ac74496`: the file and
  `tests/integration/support/` are the same in both.
- **Tree after applying it on f95d1ea:** `3d1713b1f3ea26bdffe0be4d7835433d6e79293a`.
- **sha256 of the patch file:** `15c63fe0e2ad210c0d030e41d23a611aeaf6a5c017dbb91cba7a503481f5a733`.

What it does: the predicate is now the named `finishedOnScreen(view)`. It is the same condition as before:
room `finished` and standings `final` on every screen, with the same 25 s and the same 200 ms poll. The
label is now `unfinishedScreens(…)`, which `waitUntil` evaluates only when the wait expires. It gives:

- how many screens had not finished, and up to ten of them, each with: its room (status, round, state,
  version, phase), its standings (kind, phase, version), its standings deliveries by kind, its room snapshot
  count, whether it is online, and its last errors;
- what the server holds: the room's status, state, round and version, and the standings snapshot's kind,
  phase and version;
- the farm's open listeners by kind, and each worker's event-loop load.

How to read the next sighting:

- **The server's standings are not final, or its room is not finished:** the product's finish. Stop and
  report it.
- **The server is final and some screens are not:** those screens' delivery. Look for `@firebase/firestore`
  lines just before the failure.
- **Worker load near 1.0, or delays in seconds:** the harness was starved.

Nothing is skipped, loosened, retried or lengthened. The ledger gains no row: `npm run -s ledger:switches`
says nothing under `functions/` or `src/` is beyond main, and exits 0.

## The mutations that prove the test still bites (both restored; `git status` clean afterwards)

- **M1, the product's finish broken:** `finalizeLiveChallengeMatch` made to skip writing the final snapshot.
  Classic goes red at the same wait: `35 of 35 screens not: … "standings":{"kind":"roundClosed",…}; the
  server holds room finished/closed round 2 v3, standings roundClosed/closed v3; … worker load
  [{"utilization":0.072,…}]`. Product fault, named as one.
- **M2, one screen's delivery lost:** the simulated screen `ll-classic-s07` made to ignore the `final`
  standings delivery. Red: `1 of 35 screens not: ll-classic-s07 {… "standings":{"kind":"roundClosed",…}};
  the server holds room finished/closed round 2 v3, standings final/final v3; …`. A delivery loss, named as
  one, with the server's state showing that the product did its part.

## Checks run before pushing

- `npm run lint`: exit 0. No finding in the changed file; the warnings are elsewhere and were there before.
- `npm run test:line-graph-launch:emulator` ten times in a row with the patch applied: **10 of 10 green**,
  4 of 4 tests each time. Classic took 28.9 to 29.6 s, and no `@firebase/firestore` line was logged.
- `npm run -s ledger:switches`: exit 0, no rows added.

## What I did not establish

- **What happened on 21 Dec.** Which screens were stuck, and whether it was the room delivery, the
  standings delivery, or both. The log cannot say, and 78 runs did not reproduce it.
- **Whether a silent Listen stall** (no SDK log line) exists in the emulator and client pair. It is
  plausible from the `ca9` assertion, which is the loud mirror of the same bookkeeping, but it was not seen.
- **Why the emulator's Listen stream carries a garbage frame length.** It is seen in CI and here. It is
  outside this repository: it is either the Firestore emulator or @grpc/grpc-js under the client SDK
  12.17.0. Nothing in the product's browser path uses gRPC; browsers use WebChannel.
- **Whether a test-side remedy is wanted** for a dead device connection: for example, failing at once, with
  the SDK's error, when a device's Listen stream errors, instead of waiting 25 s. That would be a change to
  the device harness (`tests/integration/support/`) shared with the launch certification. I did not make it:
  the job was the test, and the sibling suite should get the same treatment in one place.

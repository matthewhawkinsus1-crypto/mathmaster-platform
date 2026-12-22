# Lane: line-graph-launch-timeout

Branch `claude/lane-line-graph-launch-timeout`. The job: find the root cause of the recurring
`npm run test:line-graph-launch:emulator` failure, and fix it in the test only if it is the test's fault.

**Result, in one paragraph.** The suite has one known cause of failure, and it is not in the product or in
the test's waits: a simulated device's Firestore Listen stream dies with a garbage gRPC frame length, and
the client SDK then waits its maximum backoff (about 60 s) before it listens again. That device is deaf for
longer than any wait in the suite. A CI log ties it to this suite for the second sighting (#866, Sprint, 21
Dec 18:31 UTC). For the first sighting (#867, Classic's finish wait), the log has no SDK line at all. It
**reproduced here twice** (each time run 1 of a sequential ten-in-a-row of the full suite),
and the new diagnostics name its shape. One screen opened its standings and self listeners when round 3 closed, but their
first data arrived only at the finish commit, already stale (`roundClosed`), and the finish's update never
followed, while the server held `final`. That is a lost delivery in the emulator and client-SDK watch path,
with no error logged. Whether the emulator or the SDK drops it is **not established**. The patch I deliver is **diagnostics only**. It changes no wait, no condition, no tolerance, and adds no
retry. When a failing wait or check fires, it now says which screens, what each showed, when each listener
last delivered, what the server held, and what the client SDK reported, with times. The next sighting will
name its cause. On the lead's ruling there is a **second patch on top**: a scenario fails at once on a
dead Listen stream, saying "test transport fault, not the product". One connection per device (B) was
measured only, and is not in any patch.

## The two sightings

### 1. PR #867, Classic's finish wait (run 50839093463, job 156907881830, 21 Dec ~16:09 UTC)

`timed out after 25000 ms: classic: finished on every screen, with its final standings`, from `waitUntil` in
`assertFinished`.

- `duration_ms: 52780.282629`, so the wait started about 27.8 s in. A passing CI Classic takes 27.6 to
  29.9 s in total, so everything before the finish ran at normal speed.
- The `[line-launch]` report line shows all three rounds closed by the console's rule (35 answered, 32
  correct, 18 first try, 9 on the common mistake; `closeAfterLastAnswerMs` 1223, 1227, 1224). The run broke
  only at the finish.
- No JSON `ERROR` line from the functions logger. A failed final-standings write or failed finish effects
  would print one into this log (I checked that such lines reach the TAP output).
- **No `@firebase/firestore` line anywhere in the step.** The message named no screen.

### 2. PR #866, Sprint's quiet-round check (run 50865238394, job 156997612934, 21 Dec 18:31 UTC)

How the dead stream produced the failure, from the log:

| Time (UTC) | Event |
| --- | --- |
| 18:31:14.22 | The suite starts, on a fresh emulator process started at 18:31:13.40 |
| ≈18:31:14.52 | Sprint starts (it ended at 18:31:29.112 after `duration_ms: 14592.6`) |
| **18:31:17.039** | `GrpcConnection RPC 'Listen' stream 0x8542406c error. Code: 8 … RESOURCE_EXHAUSTED: Received message larger than max (3641053336 vs 17825792)`, then `Using maximum backoff delay to prevent overloading the backend` |
| ≈18:31:22.1 | The round starts. The check runs at `startsAt + 3 s` and settles for up to 4 s, so it started at about 18:31:25.1 |
| 18:31:29.112 | `sprint: a standings listener is open during the round: {"room":30,"standings":1,"self":1,…}` |

What happened: the stream died **2.5 s into the first test**, during the lobby, about 5 s before the round
started. Exactly one device still held its lobby listeners (`standings: 1, self: 1`): the one that never
heard the room go `running`. One Listen stream carries all of a device's listeners (room, standings, self,
summary), so the device heard nothing from 18:31:17.04 on. The check failed 12.07 s after the error,
inside the SDK's backoff. The lobby wait had passed before that, because joining and calibrating the clock go
through callables, not the listener. The old message did not say which device; the patch's message does.
Test 4 (`certification report`) then failed only because `report.sprint` was never filled. Classic and Rush
passed: each scenario starts a new device farm, so new workers and new connections.

### 3. Reproduced here: the #867 shape, named (sequential, unloaded, both patches applied)

`timed out after 25000 ms: classic: finished on every screen, with its final standings — 1 of 35 screens not:
ll-classic-s06 {"room":{"status":"finished","currentRound":2,"roundState":"closed","roundVersion":3,
"phase":"finished"},"standings":{"kind":"roundClosed","phase":"closed","roundVersion":3},
"standingsDeliveries":{"live":3,"roundClosed":5},"roomSnapshots":8,
"msSinceHeard":{"room":26765,"standings":26762,"self":26762,"summary":26765},"online":true,"errors":[]};
the server holds room finished/closed round 2 v3, standings final/final v3; listeners {35 of each};
worker load [utilization 0.06 to 0.07]; client SDK said: none`

Reading it:

- **The product did its part:** the server holds `final`.
- **The harness was not starved:** worker utilization was about 7 %.
- **No transport error was logged,** so fail-fast (the second patch) rightly does not fire.
- **s06 heard round 3 close:** it had all 8 room snapshots, the same count as every healthy screen, so it
  opened its standings and self listeners at that close.
- **Those two listeners last delivered 3 ms after the room's finish arrived,** i.e. at the finish commit,
  about 1 s after they were opened. Their delivery counts equal a healthy screen's (`roundClosed: 5`), so this
  was not an extra delivery: their first data after opening came late, at the next commit, with the
  pre-commit value.
- **The finish's change to the standings document never followed** (no `final` in `standingsDeliveries`).

So a watch target added just before a commit got its initial state late and stale, then missed the commit.
That is a lost delivery between the emulator and that device's SDK. It is not the product, whose finish is
one transaction, and not the test, whose condition reads current state. Whether the emulator or the SDK
drops it is not established; my earlier scratch probe for "pending" targets did not cover this shape. Log
kept as `REPRO-867.log` in the lane's scratch (not committed).

**Second sighting here, with `openedAt`** (run 1 of the ten-in-a-row after `openedAt` was added; full suite,
both patches, sequential, unloaded; log kept as `REPRO-867-openedAt.log`):

`ll-classic-s24 {"room":{"status":"finished","currentRound":2,"roundState":"closed","roundVersion":3,
"phase":"finished"},"standings":{"kind":"roundClosed","phase":"closed","roundVersion":3},
"standingsDeliveries":{"live":3,"roundClosed":5},"roomSnapshots":8,
"msSinceHeard":{"room":26780,"standings":26762,"self":26761,"summary":26780},
"msSinceOpened":{"room":53165,"standings":26909,"self":26909,"summary":53165},"online":true,"errors":[]};
the server holds room finished/closed round 2 v3, standings final/final v3; worker load about 0.07;
client SDK said: none`

The timeline, from the open times:

- **t = 0:** the standings and self listeners were re-opened, at the round-3 close.
- **t = 129 ms:** the room's `finished` arrived.
- **t = 147 ms:** each new listener delivered once, a stale `roundClosed` v3, and never again.

So the finish committed within about 150 ms of the watch target being added. The target's first snapshot
reflected the state before the commit, and the commit's change never followed. The earlier reading
("about 1 s after they were opened") was a guess without `openedAt`; it was about 0.15 s.

Both local sightings were run 1 of a fresh sequential series. With two cases that is noted, not concluded.

### The same mechanism elsewhere

- CI, 20 Dec, run 50569937435, job 156039385881 (Live Challenge launch at class scale): 25 s timeout, device
  `lc-c35-s32` still on round 0 while the server was on round 1, 31 s after the same `RESOURCE_EXHAUSTED`
  line (`1970168680 vs 17825792`).
- Here: the same error once in 24 Classic runs with three suites at once on 4 cores. One screen missed a
  round's open and failed the same quiet-round check. Separately, one SDK `INTERNAL ASSERTION FAILED (ID:
  ca9) {"pendingResponses":-1}` hung a Sprint until its 240 s timeout.

## The garbage frame length

A gRPC message on the wire is one flag byte, then a 4-byte big-endian length, then the protobuf. The three
lengths seen, read as bytes:

| Length | Hex | Bytes |
| --- | --- | --- |
| 1970168680 (CI, 20 Dec) | `0x756E6368` | ASCII `unch` |
| 3641053336 (CI, 21 Dec) | `0xD9061098` | `d9 06 10 98` |
| 3524332235 (here) | `0xD2110ACB` | `d2 11 0a cb` |

None of these is the start of an HTTP status line or an HTML page (`HTTP`, `<!DO`, `<htm`), so this is
probably not a foreign response such as an error page or a proxy reset on the Listen channel. `unch` is the
middle of `launch`, which appears in that suite's resource names (its project is `mathmaster-launch-cert`).
`0x10` and `0x0a` are protobuf field tags (field 2 varint, field 1 length-delimited). So the four bytes read
as a length came from **inside the body of a Listen response**. The reader of that stream lost its place in
the message framing: a desync, not a foreign payload. Where the desync happens is not established. The
candidates are the client's gRPC decoder (`@grpc/grpc-js` 1.9.16, which `@firebase/firestore` 4.17.0 / SDK
12.17.0 pins to `~1.9.0`), Node's HTTP/2, or the emulator writing a mis-framed message
(`cloud-firestore-emulator-v1.19.8`, firebase-tools 13.35.1). CI keeps no `firestore-debug.log` (no
artifact; each `emulators:exec` writes it in the checkout, and the next step overwrites it), so the
emulator's side at that moment cannot be read.

How the harness's connections are shaped:

- **Transport.** In Node the SDK uses gRPC (`GrpcConnection`, grpc-js). A browser uses WebChannel over
  HTTP. Real student devices never run this code path.
- **Shared connection.** The SDK makes one grpc-js client per Firestore instance, all with the same target
  and options, and does not set `grpc.use_local_subchannel_pool`. So grpc-js's global subchannel pool lets
  every device in a worker thread share **one HTTP/2 connection** to the emulator: 7 to 9 devices' Listen
  streams on one session with 4 workers, more with fewer. Real Chromebooks each have their own connection. Not
  proven to be the cause.

## Not the runner and not leftover emulator state

- **Runner.** Every job is `runs-on: ubuntu-24.04`, a standard runner label, not a larger-runner label. The
  repository is public, so that is GitHub's standard 4-vCPU public runner. My earlier assumption of 2 vCPU was
  wrong. The job log prints only the image (`ubuntu-24.04`, version 20261129.29.1), no hardware line. Step
  timings match this 4-core container: CI Classic took 28.3 s on #866 against 28.9 to 29.6 s here; Sprint took
  28.0 s on #867.
- **Leftover state.** In the 4/4 job each suite is its own `firebase emulators:exec`, with its own emulator
  process and empty data. On #866 the suite before it (`test:classroom-regrade-report:emulator`) shut its
  emulator down at 18:31:12.39, and this suite's emulator started at 18:31:13.40. Nothing was still running
  or draining on the emulator, and the stream died 2.5 s into the first test on fresh data. The same order
  holds on #867 (its emulator stopped at 16:07:58.54; this one started at 16:07:59.53).

## What was ruled out for the finish wait, and how

- **(a) Too little time.** `finishLiveChallenge` commits the room's `status: 'finished'` and the `final`
  standings snapshot in one transaction, and returns only after that commit and its effects. Measured here
  after the call returned: every one of 35 screens showed both within **1 to 16 ms**, on all 78 runs. That is
  about 0.02 s of the 25 s. Raising the number would only wait longer for a delivery that is not coming.
- **(b) A race in the test.** The predicate reads each screen's current state on every poll. The state it
  waits for cannot be legitimately replaced:
  - `projectionMayReplace` refuses anything over `final`, and the publish checks that again in its write
    transaction;
  - on the device, `acceptChallengeSnapshot` never lets an older or jittered room win over `finished`.

  A provoked race also found nothing: 24 runs fired the finish 0 to 400 ms after round 3 closed, while all 35
  screens were re-attaching their standings listeners, and all were final within 10 ms.
- **(c) A product fault.** No evidence. The finish is atomic. Its failure paths log errors that would reach
  this log, and there are none. Mutation M1 below shows what a product fault looks like in the new message.

## Run counts (this container, 4 cores)

| Setting | Classic runs | Classic failures | Finish timeouts |
| --- | --- | --- | --- |
| Whole suite, alone (baseline and diagnostic copy) | 2 | 0 | 0 |
| Whole suite, 3 at once | 9 | 0 | 0 (one Sprint hung on the `ca9` assertion) |
| Classic only, 3 at once | 24 | 1 (quiet-round check, after `RESOURCE_EXHAUSTED`) | 0 |
| Whole suite beside 3 busy-loop CPU hogs | 3 | 0 | 0 |
| Finish fired 0 to 400 ms after round 3 closed, 2 at once | 24 | 0 | 0 |
| Whole suite pinned to 2 cores (`taskset`, 2 farm workers), 2 at once | 16 | 0 | 0 |
| **Total** | **78** | **1** | **0** |

I also instrumented the SDK in a scratch run (restored; nothing of it is committed) to catch the silent
variant: a watch target whose add or remove is never answered stays "pending" and delivers nothing
(`targetDataForActiveTarget` returns null while `isPending`). In 16 runs no target was left pending during
play. The only hits were clients being shut down at the end of a test.

## The patch: diagnostics only

`slice-patches/LINE-GRAPH-LAUNCH-TIMEOUT.patch`:

- **Base:** main `ce4c0e42b415c4ef851f377fac42bb851d34177a` (after #866; base tree
  `f3f825c69fc0e76aa5f95c5671d54d2e757c3dcd`).
- **Tree after applying it:** `1b01284b76f7760be5621188516d19fef1951857`.
- **sha256 of the patch file:** `535d5b2566944c5894be1caaec2722a9450fca90c0155905d3c4257856e26e9f`.
  4 files, +88/-3.
- **History:** this version adds `openedAt`, on the lead's ruling. It replaces the accepted version
  (sha256 `06fd168b…`, tree `aa22600c…` on ce4c0e4), which differs only in lacking `openedAt`.

It changes four files, all under `tests/`:

- `tests/integration/support/liveChallengeSimStudent.mjs`: each device keeps `heardAt`, the time each of its
  listeners (room, standings, self, summary) last delivered, taken on arrival and before any simulated delay,
  and `openedAt`, the time each was last attached. `view()` reports both. Together they say whether a
  listener has delivered anything since it was (re)opened, and how soon.
- `tests/integration/support/deviceFarmWorker.mjs`: each worker keeps the last 20 warnings and errors the
  client SDK reported (`onLog` from `firebase/app`, level `warn`), with the time of each, behind a new
  `sdkLog` operation. It loads `firebase/firestore` first, because `onLog` attaches only to loggers that
  already exist. The SDK still prints everything as before. One handler sees every device in a worker, since
  they share one copy of the SDK. An entry names its worker and its stream id, not its device; read it
  against the screens' `heardAt`.
- `tests/integration/support/deviceFarm.mjs`: `farm.sdkLog()` gathers those entries from every worker.
- `tests/integration/lineGraphLaunch/lineGraphLaunchCertification.test.mjs`:
  - The finish wait's condition becomes the named `finishedOnScreen(view)`. It is the same condition, with
    the same 25 s and the same poll. Its message, built only when the wait expires, lists the screens not
    finished, each with:
    - its room (status, round, state, version, phase) and its standings (kind, phase, version);
    - its standings deliveries by kind and its room snapshot count;
    - `msSinceHeard` and `msSinceOpened` per listener, whether it is online, and its errors.

    Then: what the server holds (the room, and the standings kind, phase and version), the farm's listener
    counts, each worker's event-loop load, and what the SDK reported, with how long ago.
  - The quiet-round check is the same assertion. When it fails, its message adds the screens that are not in
    the open round, in the same per-screen form, and the SDK's report.

How to read the next sighting:

- **The server's standings are not final, or its room is not finished:** the product's finish. Stop and
  report it.
- **The server is final and some screens are not, their `msSinceHeard` is large, and the SDK reports a
  stream error at about that time:** that device's connection died.
- **The server is final and some screens are not, with no SDK line:** a silent lost delivery. This is the
  open case from #867.
- **Worker load near 1.0, or delays in seconds:** the harness was starved.

## The mutations that prove the checks still bite (all restored; product code untouched in the patch)

- **M1, the product's finish broken:** `finalizeLiveChallengeMatch` made to skip writing the final snapshot.
  Classic goes red at the same wait: `35 of 35 screens not: … "standings":{"kind":"roundClosed",…}; the
  server holds room finished/closed round 2 v3, standings roundClosed/closed v3; … client SDK said: none`.
  A product fault, named as one.
- **M2, one screen's delivery lost:** `ll-classic-s07` made to ignore its `final` standings delivery. Red:
  `1 of 35 screens not: ll-classic-s07 {… "standings":{"kind":"roundClosed",…},
  "msSinceHeard":{"room":27133,"standings":27668,"self":27667,"summary":27133} …}; the server holds … standings
  final/final v3`. A lost delivery, named as one.
- **M3, the #866 Sprint shape:** one device taken offline in the lobby, before the start. Red with CI's exact
  counts: `sprint: a standings listener is open during the round: {…"standings":1,"self":1,…}; screens not in
  the open round: ll-sprint-s02 {"room":{…"status":"lobby",…},"msSinceHeard":{"room":10767,"standings":10782,
  …},"online":false,…}`.
- **The SDK capture, end to end:** a farm device pointed at a closed port. `farm.sdkLog()` returned the SDK's
  `GrpcConnection RPC 'Listen' stream … error. Code: 14 … UNAVAILABLE` and `Could not reach Cloud Firestore
  backend` with their times. (A real `RESOURCE_EXHAUSTED` cannot be produced on demand.)

## Checks run before pushing

- `npm run lint`: exit 0, with no finding in the changed files.
- `tests/platform/liveChallengeLaunchCertificationMirror.test.mjs` and `liveChallengeLaunchTeardown.test.mjs`
  (they read the support files): 17 of 17 pass.
- `npm run test:line-graph-launch:emulator` ten times in a row with the patch applied: **10 of 10 green**, 4 of 4 tests each time; Classic 28.8 to 30.0 s; no `@firebase/firestore` line logged.
- `npm run test:live-challenge-launch:emulator` (it shares the device farm): 10 of 10 tests pass (4 min 16 s).
- `npm run -s ledger:switches`: exit 0, no rows added. Nothing under `functions/` or `src/` changes.
- With **both** patches applied: `npm run lint` exit 0; `tests/platform/ci*.test.mjs` 73 of 73, and the
  mirror, teardown and transport-fault platform tests 19 of 19; `npm run test:line-graph-launch:emulator` ten
  times in a row: run 1 **failed** with the reproduction above (the #867 shape; no SDK line); runs 2 to 11, **ten in a row, green**.
- With **both re-cut patches** applied (`openedAt` added), on ce4c0e4:
  - `npm run lint` exit 0.
  - `tests/platform/ci*.test.mjs` 73 of 73.
  - The mirror, teardown and transport-fault platform tests 19 of 19.
  - `npm run test:line-graph-launch:emulator` ten in a row: run 1 (20:14 UTC) **failed** with the #867
    shape (`ll-classic-s24`, above). Runs 2 to 11 (20:16 to 20:33 UTC) are **ten in a row, green**, 4 of 4
    each, 1 min 42 s each. No retries.
  - The mutations M1 to M3, A1 and A2 were not re-run for this cut: `openedAt` only adds a field to the
    failure message, and no check changed.
  - `npm run test:live-challenge-launch:emulator`, which shares the device farm and the simulated student:
    10 of 10 tests pass (4 min 38 s, run alongside the probe runs below).

## Remedies beyond diagnostics: the lead's rulings

1. **A, fail at once on a dead stream:** built, as the second patch below.
2. **B, one connection per simulated device:** measured only, on this lane. It is not in any patch for main
   until the lead rules on the numbers (below).
3. **C, re-attach a device's listeners at once on a stream error: rejected.** It is not what a real tab
   does. The browser SDK runs the same persistent-stream logic over WebChannel, and on `RESOURCE_EXHAUSTED` it
   also jumps to its maximum backoff; only a page reload starts it fresh. A harness that reconnects at once
   would be more forgiving than a real device. It would be a retry around the check that could also hide a real
   lost delivery.

## The second patch: a transport fault fails the scenario at once

`slice-patches/LINE-GRAPH-LAUNCH-TRANSPORT-FAULT.patch`, applied **after** the diagnostics patch:

- **Base:** main `ce4c0e42b415c4ef851f377fac42bb851d34177a` with the diagnostics patch applied (tree
  `1b01284b76f7760be5621188516d19fef1951857`).
- **Tree after both:** `b44d308c862b81d968951ba34bfce1e0de4f66fc`.
- **sha256 of the patch file:** `2e5bf06358966d19fae36ef46bfa1e9935af6f9c8f567a5d3d1443cdf852214d`.
  4 files, +100/-3. It was re-cut on the new diagnostics patch: only the hunk line numbers in the
  certification test moved, by 2, and the content is the earlier version's (sha256 `b6a82614…`).

It changes four files, all under `tests/`:

- `tests/integration/support/deviceFarm.mjs`:
  - `isTransportFault(message)` is true only for the SDK's `RPC 'Listen' stream … RESOURCE_EXHAUSTED:
    Received message larger than max`. That is the mis-framed message: a length read from inside a message.
  - The farm records every fault a worker reports and offers `onTransportFault(listener)`, which also
    replays faults already reported, and `transportFaults()`.
- `tests/integration/support/deviceFarmWorker.mjs`: the SDK log handler (now named `heardFromSdk`) posts a
  matching line to the farm at once.
- `tests/integration/lineGraphLaunch/lineGraphLaunchCertification.test.mjs`: each scenario's body runs inside
  `whileTransportHolds(farm, label, body)`, which rejects on the first fault with:

  `<label>: test transport fault, not the product — a simulated device's Firestore Listen stream died in the
  test's own gRPC transport (worker N, <time>): <the SDK's line>`

  `closeScenario` still runs in `finally`, and the bodies are unchanged.
- `tests/platform/launchCertTransportFault.test.mjs` (new; CI globs `tests/platform`) holds the pattern to the
  two lines CI printed. It also holds that these are **not** faults: a refused connection (`UNAVAILABLE`),
  "Could not reach Cloud Firestore backend", the backoff line, the same error on the `Write` stream, and the
  `ca9` assertion. The `ca9` assertion is in the SDK's watch bookkeeping, code a browser runs too, so it is not
  the harness's transport.

What it does **not** do:

- No wait, timeout or condition changes, and there is no retry.
- A fault never lets a test pass: it can only make the test fail sooner. It can also fail a run that would
  have passed by luck (a device that went deaf at a moment nothing waited on it). That is stricter, not looser.
- The Live Challenge launch certification shares the farm but does not use `whileTransportHolds` (its patch
  would be the same three lines a scenario). It only gains the farm's new message handling, and its suite is
  green.

Mutations (scratch-only, restored):

- **A1:** a worker feeds the exact #866 SDK line into its log handler 15 s after the farm starts. Classic
  goes red **3.4 s after the fault**, at 18.4 s instead of a later wait, with `classic: test transport fault,
  not the product — … (worker 3, …): Firestore (12.17.0): GrpcConnection RPC 'Listen' stream 0x8542406c
  error. Code: 8 … RESOURCE_EXHAUSTED: Received message larger than max (3641053336 vs 17825792)`. The process
  exits at 22.8 s, with no stray activity after the test and no unhandled rejection.
- **A2:** the same with an `UNAVAILABLE` line instead. Classic stays green (37.2 s): an ordinary connection
  warning is not a fault.
- The diagnostics mutations M1 to M3 above are unaffected: their checks are unchanged.

## B, measured: one connection per device

**Result: inconclusive. The events were too rare to show anything either way.** Nothing of B is in any
patch.

What was measured:

- **Setup.** In a separate scratch worktree (main `ac74496` plus both patches), the device workers took one
  extra, env-gated block. With `ONE_CONNECTION_PER_DEVICE=1` it replaces grpc-js's
  `subchannel-pool.getSubchannelPool` with its local form, so every device channel gets its own pool and so
  its own HTTP/2 connection. It touches only the worker thread's copy of `@grpc/grpc-js`, the one the client
  SDK uses; the server copy under `functions/node_modules` is separate.
- **Check that it does what it says.** Client TCP connections to the emulator, counted from `/proc/net/tcp`
  25 s into a Classic run: **10 with the shared pool, 41 with one per device** (35 devices plus about 6 for
  the server copies and the host).
- **Runs.** Classic only, three suites at once on 4 cores, the load where the error showed before (1 in 24).
  Each slot alternated the arms run by run, so both saw the same conditions: **45 runs per arm, 90 in all,
  19:46 to 20:16 UTC.**

| Arm | Runs | Failed | `RESOURCE_EXHAUSTED` | `ca9` | #867 shape (finish wait) | Quiet-round failure | Classic median (min to max) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Shared connection (as today) | 45 | 0 | 0 | 0 | 0 | 0 | 41.6 s (38.3 to 46.9) |
| One connection per device | 45 | 0 | 0 | 0 | 0 | 0 | 41.7 s (36.2 to 46.8) |

Zero events in both arms says nothing about whether B helps. The shared arm's own rate under this load is
now 1 in 69 runs (the earlier 1 in 24 plus these 0 in 45). Telling a halving of a rate of about 1.5 % from no
change would take on the order of a thousand runs per arm. What the numbers do show is that B costs nothing
measurable: the same durations, and no new failure in 45 runs. If the lead wants B for main, the case for it
is fidelity (no classroom shares one connection), not a measured reduction. The experiment's block is kept in
`docs/handoffs/lanes/line-graph-launch-timeout-B-experiment.diff` (against the worker with both patches
applied), for reference, not for applying.

## If a real student's screen had the #867 shape (read-only; the lead's question)

The question: in production, a student's standings listener is attached just before the finish commit, its
first snapshot is stale, and the final one never arrives. What does that student see, for how long, and can
the product recover without a reload? Every citation is main `ce4c0e42b415`. The three product files are the
same on this branch as on main.

**What the student sees.**

- The room listener delivers `finished`, so the screen switches to the finish view
  (`src/components/liveChallenge/LiveChallengeStudent.jsx:1530-1552`).
- That view shows final standings only from a `final` snapshot
  (`LiveChallengeStudent.jsx:1407`). A `roundClosed` snapshot gives `finalStandings = null`, so `finalRows`
  is empty (`:1409`) and `finalLoading` is true (`:1421`).
- So the card reads "Challenge complete", then **"Loading your final place…"**, then the heading "Final
  Standings" over an **empty board** (`src/components/liveChallenge/ChallengeStudentShell.jsx:264`, `:296-301`
  and `:308`, which gets `rows=[]`).
- No place, score line, podium or confetti appears, because each needs `finalSelf`, which comes from
  `finalRows`. The recap and the exit button still show.
- The screen never shows the stale board as final, which is correct (`:1404-1407`). It just never stops
  loading.

**For how long.** Until something re-creates the standings listener, or the SDK delivers the document again.
Nothing in the finished view does either:

- The listener's effect depends only on `roomId` and `questionSetRoundOpen` (`LiveChallengeStudent.jsx:1127-1138`).
  After the finish, `questionSetRoundOpen` is false and stays false (`:1102`), so the effect never runs again.
- The two `online` handlers retry a pending answer (`:568-581`) or record a launch event (`:1031-1044`).
  Neither touches the listeners.
- There is no timer on the finished view other than the repair below.
- So it lasts until the student reloads, leaves and re-opens the room, or the SDK itself happens to
  redeliver. In the reproduction it lasted at least 26.8 s, until the test ended.

**The recovery the product has, and why it does not help this shape.** There is one guard
(`LiveChallengeStudent.jsx:1193-1209`):

- When the room is finished, the standings and the summary have both delivered (`projectionFresh &&
  summaryFresh`), and the standings are not `final`, the screen calls `ensureLiveChallengeFinalStandings`
  **once per room, after 2.5 s**.
- This shape meets that condition, so the call is made. But the callable reads the server's standings, finds
  them already final and current, and returns `{ ensured: true, existing: true }` **without writing anything**
  (`functions/liveChallengeFunctions.js:3671`, and again inside its transaction at `:3681`).
- With no write there is no new snapshot, so a listener that missed the final update gets nothing new.
- The screen ignores the callable's result (`.catch(() => {})` at `:1206`) and never asks again
  (`finalRepairAskedRef`).
- So the guard repairs a final that is **missing on the server**. It does not repair a final the **client
  missed**.

So, plainly: **the product has no way to recover from this shape without a reload.**

Two notes on the test side:

- The simulator does not model the 2.5 s repair call at all (`tests/integration/support/liveChallengeSimStudent.mjs`
  has no `ensureLiveChallengeFinalStandings`). That is a gap in how faithful it is. Modelling it would not
  have rescued `ll-classic-s06`, because the server already held `final`.
- Whether this shape can happen in production is **not established**. The reproduction is the Node SDK over
  grpc-js against the emulator. Browsers use WebChannel against the real backend. Real snapshot listeners
  are meant to be eventually consistent, so a lost update there would be an SDK or backend bug. The point is
  that the product would not mask it if it happened.

**The smallest product-side guard (a sketch, not built; a question for the owner).** It goes in the same
`finalMissing` effect (`LiveChallengeStudent.jsx:1202-1209`):

1. Keep the 2.5 s `ensureLiveChallengeFinalStandings` call as it is.
2. If the screen is still `finalMissing` N seconds later (say 5 s after the call settles, whatever its
   result), do **one** server read: `getDocFromServer(doc(db, 'liveChallengeRooms', roomId, 'standings', 'current'))`,
   and the student's own `playerSummaries/{studentId}` if their own final is also missing. Then
   `setProjection(data)` / `setOwnSummary(data)` only when the read is `final` (a final snapshot is terminal,
   so this cannot go backwards).
3. Once per room, behind a ref like `finalRepairAskedRef`. In a normal finish it costs nothing, since the
   effect never arms. On a stuck screen it costs one or two document reads, with no listener churn, no loop
   and no new callable.

The alternative is to re-create the standings listener once (a key bumped in the effect's dependencies). That
also sends the document again, but it closes and re-opens a watch target, and one read is smaller.

The scratch probe below tests exactly this read against the reproduction.

**Correction (21:40 UTC): `getDocFromServer` does not do what this sketch needs.** In `@firebase/firestore`
4.17.0, `getDocFromServer` is a one-shot snapshot listener with source `server`
(`firestoreClientGetDocumentViaSnapshotListener`, then `readDocumentViaSnapshotListener`, in
`common-B2I0AjXl.node.mjs`).

- When a listener on the same document is already open, `eventManagerListen` reuses that query's view
  (`queries.get(query)`, then `onViewSnapshot(queryInfo.viewSnap)`). So the read is answered from the open
  listener's view, with no server round trip, whenever that view is not `fromCache`.
- In the #867 shape the standings listener is open and its stale view is not from cache. So this read would
  return the same `roundClosed`.
- The probe's plumbing check (`readMs: 2`) fits this. Its planted fault dropped the final in the callback,
  after the SDK's view already had it, so it never tested this case.
- The guard as built uses a different read; see the lead's ruling and the FINAL-STANDINGS-GUARD notes.

## The scratch probe: one server read on the stuck screen (lead's ruling: scratch-only, not in main)

**What it is.** It ran in a separate scratch worktree (main `ce4c0e4` plus both patches) and is in no patch.
When the finish wait expires, it does this for each screen not finished:

- reads `standings/current` once with `getDocFromServer`, through **that device's own** Firestore client;
- waits 3 s and records whether the device's standings listener delivered anything after the read.

The finish wait's message then carries
`PROBE [{studentId, server, readMs, listenerBefore, listenerAfter, deliveredAfterProbe}]`. How to read it:

- **`server: final`, and the listener catches up after the read:** that client's watch view had lost the
  update, and a fresh server read on the same connection fixes it. This would support the product guard
  sketched above.
- **`server: final`, and the listener stays stale:** the server answers that client, but its existing
  watch target never delivers.
- **`server: roundClosed`:** the emulator itself serves that client a stale document.

**Plumbing check (a planted fault, scratch-only).** `ll-classic-s07`'s standings listener drops its `final`
snapshot. The output was
`PROBE [{"studentId":"ll-classic-s07","server":"final v3","readMs":2,"listenerBefore":"roundClosed v3","listenerAfter":"roundClosed v3","deliveredAfterProbe":false}]`.
The read works, and the message reports it.

**Runs looking for a natural case (21 Dec 20:34 to 21:05 UTC).** The full suite, three at a time on 4 cores,
no planted fault, **40 runs**:

| Result | Runs |
| --- | --- |
| Green, 4 of 4 | 38 |
| Listen-stream `RESOURCE_EXHAUSTED` (`677668198` = `0x28646566` = ASCII `(def`, bytes from inside a message again). The transport-fault patch failed Sprint at once: `sprint: test transport fault, not the product — … (worker 3, 2026-12-21T20:38:48.892Z) …` | 1 |
| SDK `INTERNAL ASSERTION FAILED (ID: ca9) {"pendingResponses":-1,"targetId":1002}` at 20:49:41, then Sprint ran to its 240 s test timeout; Classic and Rush passed. The process then did not exit until it was stopped at 21:19. In CI the step's `timeout-minutes: 10` would end it, and the step fails either way. | 1 |
| The #867 shape (the probe's case) | **0** |

**Result: the probe never fired on a natural case**, so emulator versus SDK is still **not established**. The
two natural #867 sightings here were both run 1 of a sequential series. A sequential series under the probe
is the next thing to try, if the lead wants it.

The `ca9` assertion is the SDK's own watch bookkeeping, code a browser runs too. The transport-fault patch
deliberately does not treat it as a transport fault (its platform test holds that).

One correction to the record: a diagnostics process of mine, left over from 17:44 UTC, was found idle in
the main checkout at 21:19 and stopped. It used about 8.5 CPU-minutes in 3.5 h (about 4 % of one core), which
is too little to change any count on this page, but it was there during the measurements.

## The Final Standings guard (product slice; the lead's 21:24 brief and the B1 ruling of 21:27)

`slice-patches/FINAL-STANDINGS-GUARD.patch`, on main `8edb985`:

- sha256 `433e997c90ee89cd79069a7ce91e6722a2718552ae74aff2d5c75ebb535d5057`;
- tree `e39d70b03ae6ac0a905a32e21acfc68bc5c18521` alone;
- tree `f00eda01ff96eb03150b681185d38c1d9802175a` with both earlier patches, in either order;
- 13 files, +972/−13.

The record that goes with it is `docs/plans/switch-ledger/notes/final-standings-guard.md`, inside the patch.
It has the fault, the fix, why the read is a query, what B1 still rides on, and B3 as a proposal.

**What it does.**

- Same condition as before (`finalMissing`): the existing 2.5 s `ensureLiveChallengeFinalStandings` call.
- If the screen still waits 5 s after the call answers, one read of the final from the server, applied only if
  it is final.
- Each step at most once per room. Nothing at all in a normal finish.
- **The read is B1, not `getDocFromServer`.** It is a `getDocsFromServer` query on the room's `standings`,
  for standings only (students may not list summaries). It filters `kind == 'final'` rather than the ruling's
  `documentId() == 'current'`, because `documentId` would change the 380 KB Firestore SDK chunk on every
  first-load path (+3 bytes, a new hash). The `kind` form leaves that chunk byte for byte main's.

**On main `d65260fb4b86` (#875).** The patch applies cleanly:

- tree `ef09eae23cba4090c995ac4c7a0999e917c0b19f` alone;
- tree `1d405df19ff693bbf9e595efa7a717af432d0995` with both earlier patches, in either order.

#875 touches only Solver Race files and their ledger records, none of this slice's. On that base, the slice's
unit tests and `switchLedger.test.mjs` pass (26 of 26), and `ledger:switches` is clean.

**The `kind == 'final'` query: who may run it.** The lead accepted it in place of `documentId()`.
`tests/rules/liveChallengeFinalStandingsReadRules.test.mjs` runs exactly that query (the app's own
`finalStandingsQuery` and `readFinalStandingsFromServer`) through the real `firestore.rules`:

- test 1: a student invited to the room may run it and gets the final;
- test 2: a student invited to another room, and a signed-out caller, may not;
- test 3: the room's student may not run it for another room;
- test 4: the room's teacher may, another teacher may not.

**The `kind == 'final'` query: no composite index needed.** It is one equality filter on one field
(`kind`), on one collection (`liveChallengeRooms/{room}/standings`, not a collection group), with no
`orderBy` beyond the implicit `__name__`. Firestore serves that from the single-field index it builds for
every field automatically. `firestore.indexes.json` on `d65260fb` has no composite index on `standings` and
no `fieldOverrides` exempting `kind`, so that automatic index exists. The emulator does not enforce indexes,
so this rests on that reasoning and that file, not on a test.

**The lead's conditions.**

1. **The read is a real round trip with the listener open.** This is held by
   `tests/rules/liveChallengeFinalStandingsReadRoundTrip.test.mjs`, which counts the requests on the Listen
   stream:
   - the read sends one `addTarget` of its own, a `structuredQuery` on `standings` with `kind == 'final'`,
     and returns the final;
   - `getDocFromServer` of `standings/current`, the control, sends none;
   - it goes red when the read is changed to `getDocFromServer`.
2. **The hunt** (scratch only): sequential Graph the Line launch runs on the combined tree, with the
   simulator running the screen's repair. A natural #867 shape would show as a screen with
   `{"asked":1,"read":1,"applied":1,"lostFinals":0}` in the new "needed the final standings repair"
   assertion.
   - **Final count (23:22–00:39 UTC):** 45 runs, 44 green. No screen needed the repair in any run, so there
     was **no #867 sighting**: B1 was never exercised by a natural case. The evidence the lead asked for
     does not exist yet.
   - **Run 29 failed:** Sprint and the report failed; Classic and Rush passed.
     - The cause was the known transport fault: `RESOURCE_EXHAUSTED: Received message larger than max
       (3370884544 vs 17825792)` on one Listen stream at 00:10:53, 3.2 s into Sprint.
     - The named fault from the second patch was raised, but it was **masked**. `closeScenario`'s
       `finally` then failed its own assertion, "every listener a device opened was closed" (4 !== 0), and
       that error replaced the named one.
     - The two earlier faults struck 8 s and 18 s into their scenarios, with every listener closed, so their
       named message survived.
     - Which 4 listeners stayed open is not logged. Why is not established. The likely cause, not shown, is a
       device still loading when the fault hit, opening its listeners after shutdown. The slice's simulator
       changes pass the SDK's own unsubscribe through, and apply nothing to a closed device.
     - A test-only follow-up would keep the named fault when `closeScenario` also fails. It is not made here.
3. **B1 still rides the watch path;** only B3 avoids it. This is said in the record, with B3 sized there:
   about 75 lines with tests, plus a functions deploy, with no rules change, no new callable and nothing on
   the first load.

**Gate on the slice.** Everything below was run on the slice, with no retries.

- `npm run test:platform`: 21,965 of 21,969 pass, 3 skipped, and 1 failure that is not the slice.
  - The failure is `testsAffected`, "over past pull requests …": `a real sample was checked (91)`.
  - It fails the same way on unchanged `8edb985` here, because this clone is shallow.
  - The 44 tests that reach the slice's files were run again after the last change: 643 of 643.
- `npm run test:rules`: 420 of 420.
- `npm run test:live-challenge-launch:emulator`: 11 of 11, including the new lost-final scenario.
- `npm run test:line-graph-launch:emulator`: 4 of 4.
- `npm run test:challenge-finish`: 665 of 665.
- `npm run build`, `build:firebase`, and the first-load budget: within baseline.
  - Raw first-load bytes are main's on all three paths.
  - The Firestore SDK chunk is identical, hash included.
- `npm run lint`: exit 0, nothing in the slice's files.
- `ledger:switches`: every hunk box (d), none unexplained.
- `switchLedger.test.mjs`: 14 of 14.
- Browser journeys:
  - `liveChallengeShellQa.mjs`: every scenario, no findings.
  - `lineGraphGame.mjs`: no findings.
  - A first shell QA run had a KaTeX font refused with 403 because node_modules was a symlink outside the
    worktree. With a real node_modules copy, it is clean.

## The close keeps the transport fault, and names what is still open (test-only; the lead's ruling of 00:40)

`slice-patches/LAUNCH-SCENARIO-CLOSE.patch`, on main `fadc4f06eff0` (P1 and P2 are in it as #877):

- sha256 `835aff425ac7e8f9f5919a22e08e74dc46283b9b2e3ced7ea37c8cab048bad8e`;
- tree `1b5a034af72f8e751cc19bdc2c130f9d820ded63` alone;
- tree `ec9ff7e53590146971fb8ead008529fb12525d26` with the guard patch, in either order;
- 6 files, +295/−26, all under `tests/`.

The guard patch is unchanged. On this main by itself it gives tree `6e7556a35b728d00770ef94ec087929176e214a4`.

**What it changes.**

- **The close moved into one place.** `closeScenario` is now
  `tests/integration/support/launchScenarioClose.mjs`, and the Graph the Line certification imports it in
  place of its local copy.
- **A failed scenario keeps its own failure.** Each of the three scenarios records its failure, rethrows it,
  and hands it to the close. When the close also fails, its failure is attached to the scenario's: in the
  message ("and while closing the scenario: …", count included) and as `failure.closeFailure`. It never
  replaces it.
  - This applies to any scenario failure, not only the transport fault. A failing assertion was hidden the
    same way.
- **The listener check is unchanged in force.** A scenario that passed and leaves a listener open still fails,
  with `assert.equal(total, 0)`. The farm is still closed in every case. No wait or condition moved.
- **The check names what is open.** The simulator now counts each listener with its device, its path, when it
  was opened, and whether its device had already been shut down by then (`openedAfterShutdown`). The farm
  lists them (`openListenerList`). The message reads, for example: `room liveChallengeRooms/<room> (device
  ll-sprint-s29, opened 2026-12-22T00:48:12.372Z)`, with `, AFTER its device was shut down` when that was
  the case.
- **One thing learned.** Graph the Line devices never open the invite listener, so run 29's four were not
  invites.

**Tests.** `tests/platform/launchScenarioClose.test.mjs`, 8 tests, covering both orders:

1. A transport fault, then listeners left open: the fault is reported, with the count and names attached.
2. No fault, listeners left open: the listener check fails the run, naming each one.

The other six cover: every listener closed; a close that throws on its own; listing that fails; the cut at 20
lines; the certification's three scenarios wired to the shared close; and every simulated listener counted
with its path.

**Mutations,** each restored, each red:

- the close's failure replacing the scenario's (the old behaviour);
- a passing scenario's leak swallowed;
- no listener check once a scenario failed;
- up to 4 open listeners allowed;
- the count not attached.

**A planted leak in the real suite.** The room listeners were left open at shutdown. Sprint, Classic, Rush and
the report all went red, and the message named each device's room listener with its path and time. Restored.

**Gate on `fadc4f06` with this patch.** No retries.

- `npm run test:platform`: 21,969 of 21,973 pass, 3 skipped, and 1 failure that is not this patch.
  - The failure is the shallow-clone `testsAffected` sample, `a real sample was checked (91)`, as on every
    base here.
- `npm run test:line-graph-launch:emulator`: 4 of 4.
- `npm run test:live-challenge-launch:emulator`: 10 of 10.
- `npm run lint`: exit 0, nothing in these files.
- `ledger:switches`: clean (no `src` hunk).
- On the combined tree `ec9ff7e`:
  - line-graph launch: 4 of 4;
  - live-challenge launch: 11 of 11, including the guard's lost-final scenario;
  - the close, guard and teardown platform tests: 22 of 22.

**Can the guard leave anything open? No listener, from what I read.**

- **The guard's state is one timer and one read.** `challengeFinalRepair.js` holds at most one timer at a time,
  set through `setTimer` and cleared by `clearTimer`. Step 1 and step 2 cancel it. `dispose()`, run on the
  screen's unmount and on the simulator's shutdown, clears it. A read that answers after `dispose()` or a room
  change is dropped and applies nothing.
- **The read opens no listener of the app's, or of the simulator's census.**
  - The read is `getDocsFromServer` (`challengeFinalStandingsRead.js`). In `@firebase/firestore`, that is
    `executeQueryViaSnapshotListener`: a one-shot `QueryListener` (`waitForSyncWhenOnline`) whose first
    snapshot mutes it and calls `eventManagerUnlisten` before resolving.
  - A first snapshot from cache (offline) is also unlistened, then rejected as UNAVAILABLE.
  - A listen error rejects it, and the event manager drops the query.
  - The only case where the SDK holds it is a stream that never delivers anything. Then it is held inside the
    SDK until the stream recovers or the client is terminated, which `device.firebase.shutdown()` does in the
    simulator.
  - It never goes through `counted`, so it cannot be one of the open listeners this check counts.
- **The simulator wrappers open nothing.** The guard's simulator wrappers (`withScreenListeners`) return the
  service's own unsubscribe unchanged, so they cannot leave a counted listener open either.

## Audit four's advisory on the guard's test 9 (test-only; the lead's ruling of 01:49)

Audit four took the guard, with nothing owed. Its one green mutation dropped the read's `!disposed` check. Test 9
says "an answer after it is dropped", but it ends before any read is asked. The guard patch stays byte for
byte as audited (sha256 `433e997c…5057`). The case is added in a second patch, which applies after the guard:

`slice-patches/GUARD-DISPOSE-IN-FLIGHT.patch`:

- sha256 `0cae2b461f4193bd5bf0906950fe7bf85f34ef55bb8d800e6cd9124aa7cfc5f2`;
- 2 files, +61/−1: the guard's unit test file and its record;
- it needs the guard patch first and does not apply without it.

**The order, on main `68a1347a1684`** (#878 and #879 are in it, none of these patches):

1. `FINAL-STANDINGS-GUARD.patch` gives tree `55d950d9164fda08d11fc82d62c36b379672dc11`.
2. Then `GUARD-DISPOSE-IN-FLIGHT.patch` gives tree `cf3434e6242998d5daa00ff0dc350dd18f0d6b89`.
3. `LAUNCH-SCENARIO-CLOSE.patch` is independent of both:
   - alone it gives tree `05498431b9b7fd6ff3c92c3330981423b4b2439d`;
   - all three give tree `fd1c1f5b7f8ae3f24b24ce86ee477c779d8bc0af`, whether it lands before, between or after.

**The two tests.**

- **Leaving the screen while the read is on its way.** Step 2's read is held pending, the screen leaves, then
  the read answers with a final. `onFinal` is never called, nothing is read again, and no timer is left.
  - Red when the read's `!disposed` check is dropped, which is audit four's green mutation.
- **Leaving the screen while the call is on its way.** The call is held pending, the screen leaves, then the
  call answers. No wait for a read is started, and nothing is read or applied.
  - Red when both call-side checks are dropped (the call's `stillWaitingIn`, and `arm`'s `disposed`).
  - Either check alone still holds it, so dropping just one stays green, by design.

**Gate on `68a1347` with all three patches (tree `fd1c1f5`).** No retries.

- `npm run test:platform`: 22,019 of 22,023 pass, 3 skipped, and 1 failure that is not these patches.
  - The failure is the shallow-clone `testsAffected` sample, as on every base here.
- The guard, close, teardown and switchLedger tests: 38 of 38.
- `npm run test:line-graph-launch:emulator`: 4 of 4.
- `npm run test:live-challenge-launch:emulator`: 11 of 11.
- `npm run lint`: exit 0.
- `ledger:switches`: clean.

## The Live Challenge launch certification uses the same close (test-only; the lead's ruling of 02:47)

Audit four took both follow-ups. Its note, not owed: `liveChallengeLaunchCertification.test.mjs` kept its own
older `closeScenario`, so a failed close there could still replace a scenario's real failure. Cut as a third
patch, `slice-patches/LIVE-CHALLENGE-LAUNCH-CLOSE.patch`:

- sha256 `6c164820c2296d8a616a189d3a52eef2f5fc527046e3ce8eda279dd5fa58a2aa`;
- 2 files, +50/−20, test only;
- it needs `LAUNCH-SCENARIO-CLOSE.patch` first, for the shared module and its test file;
- it does not need the test 9 patch.

**The order, on main `82bd3dd7f7ff`** (the guard is in it, as #881):

1. `GUARD-DISPOSE-IN-FLIGHT.patch`, then `LAUNCH-SCENARIO-CLOSE.patch`, gives tree
   `fd1c1f5b7f8ae3f24b24ce86ee477c779d8bc0af`.
2. Then this patch gives tree `48b0f257b02b65171364e47c26c32d64ae289f7b`.
   - The test 9 patch may also come after the close patch: the result is the same tree.
   - Without the test 9 patch, the close patch then this one gives tree
     `3deec03d24dac5b9a9b834dc066f30b4213fa01a`.

**What it changes.**

- The suite imports the shared close and drops its local copy.
- Each of its five scenarios declares `failure` before its `try`, records and rethrows its own failure, and
  hands it to the close. The sizes scenario is one per class size. Endurance keeps its inner
  `try`/`finally` that cancels the active room.
- `tests/platform/launchScenarioClose.test.mjs` gains test 9, which pins that wiring at all five sites.
- `liveChallengeLaunchTeardown.test.mjs` still holds the console's declaration and its close.

**A planted close failure does not replace the real one.** In the real suite, two plants were made, then both
reverted:

- quiet-host threw its own error at the end of its body;
- every device's room listener was left open at shutdown.

What the suite reported:

- **Quiet-host** reported `PLANTED: the quiet-host scenario failed on its own`, followed by `(and while closing
  the scenario: a quiet host: every listener a device opened was closed. Still open: room
  liveChallengeRooms/… (device lc-quiethost-s05, …); …`.
- **Lost-final, Rush and endurance**, which passed their bodies, failed on the listener check. It named each
  device's room listener.
- **The six class sizes** each reported their own mid-game listener census, the first thing the leak broke.
  That failure was kept, not replaced by the close.

**Gate on the tree with all three follow-ups** (`48b0f25`, worktree on `68a1347` + guard; same tree as on
`82bd3dd`). No retries.

- `npm run test:live-challenge-launch:emulator`: 11 of 11.
- The 46 platform tests that reach the changed files, including the certification mirror and teardown tests:
  656 of 656.
- `npm run lint`: exit 0.
- `ledger:switches`: clean.
- The full platform suite was not rerun for this patch. The tree differs from `fd1c1f5`, gated in full above,
  only in these two test files.

## MIDNIGHT-WAIT-STEP-LIMIT (CI only; the integrator's slice of 22 Dec, 07:27)

`slice-patches/MIDNIGHT-WAIT-STEP-LIMIT.patch`, on main `d9b7ad8b57e4`:

- sha256 `a7a6fb76f4dcee39685da5090e472baa63a7df056073fd6a95712b132fd38a75`;
- tree `42af9d7b55332c40e9607b5e0b0af6d425cd9124`;
- one file, `.github/workflows/full-platform-suite.yml`, +11/−2. No test changed.

**The fault.** The step "Run Live Challenge finish integration suite" had 10 minutes, and a run that starts near
Chicago midnight waits longer than that on the real clock. On #885, the jobs that started at 05:50 and 06:06 UTC
were each stopped at the 10-minute limit with 18 passed and 0 failed.

**Who waits.** `withinOneSchoolDay` is called by three suites. The longest wait is `runMs + sinceMs`, for a call
made just under `runMs` before midnight. The function itself, evaluated at every second around midnight (winter,
summer and both clock-change days), gives:

| Suite | `runMs` | `sinceMs` | Longest wait |
|---|---|---|---|
| `dolExtraTimeServer` | 10 min | 24 min | 34 min |
| `testCycleCertification` J, L | 5 min | 2 min | 7 min |
| `testCycleCertification` K, M | 5 min | 0 | 5 min |
| `testCycleSecureWorkflow` | 6 min | 0 | 6 min |

`dolExtraTimeServer`'s own comment says "at most about 25 minutes, just after midnight". That is the wait for a
run that starts at midnight; one that starts 10 minutes before waits 34. The comment is in a test, so it is
reported here and not changed.

**Which steps run them.** One: `npm run test:challenge-finish`, in the job `live-challenge-finish`.

- No workflow runs `test:test-cycle-certification`, the only other script that names one of the three.
- `ci.yml` calls the whole suite workflow and sets no limit of its own on it.

**The arithmetic.**

- Every wait is for the same midnight and falls between 10 minutes before it and 24 after. So the waits together
  add at most 34 minutes to a run, however the files are scheduled.
- The step took 324 to 418 s (median 374) in 36 successful jobs: 7 minutes at most.
- Step: 7 + 34 = 41. The limit is 45: the old 10 for the suite, and 35 for the wait.
- Job: setup and the other small steps took at most 59 s, and the demo people writer's step keeps its limit of
  10. 1 + 45 + 10 = 56. The limit is 60.

**The cost.** A real hang in this step now takes 45 minutes to stop, not 10. Near midnight, the job also holds its
full-suite lane for up to about 42 minutes.

**The worst case, rehearsed on the real clock.** In a scratch copy, `withinOneSchoolDay` was made to sleep each
suite's longest wait, once per file, and `npm run test:challenge-finish` ran under `timeout 45m`. The waits were
2041, 421 and 361 s. Exit 0 after 2112 s (35.2 minutes), 666 of 666. What it does not show: a run on GitHub's
runner across a real midnight.

**Gate.**

- The 56 test files that read workflows or the CI plan: 553 tests, 551 pass, 1 skipped, 1 fails. The failure is
  the `testsAffected` sample ("a real sample was checked (91)"), this clone's short history; it fails the same way
  without the patch.
- No pin needed a change. `integrationSuiteConfig.test.mjs` asks only that the step has a limit. No test ties the
  limit to the wait; the workflow comment names it.
- Lint: exit 0. `ledger:switches`: clean.

### The comment correction (the integrator's yes of 08:19)

Audit four took MIDNIGHT-WAIT-STEP-LIMIT (row 9f05ddee2) with nothing owed. The comment it names is corrected in
its own patch, `slice-patches/MIDNIGHT-WAIT-COMMENT.patch`:

- sha256 `c205742f99756320c953477cad6ff5c9561fd9df494577926677601e3768e473`;
- one comment line in `tests/integration/dolExtraTimeServer.test.mjs`: "at most about 25 minutes, just after
  midnight" becomes "at most 34 minutes, begun 10 before midnight (10 + 24)". No code, timing or assertion;
- after MIDNIGHT-WAIT-STEP-LIMIT on main `d9b7ad8b57e4`, tree `7afced414b7838259c12812fe4cb1947c234cb0e`; alone,
  tree `de55cf0ebe8d2c888b07b6b20a155b3ba6a52fdd`.

The suite itself passes 8 of 8 on the emulator, and the related platform tests 10 of 10. The ledger is clean and
needs no record (nothing under `src/` or `functions/`).

## What I did not establish

- **What happened on 21 Dec at 16:09 (#867), for certain.** Its log has no SDK line. The local
  reproduction matches its shape (one Classic finish wait, no SDK line), but its screens were never named,
  so the match is likely, not proven.
- **Whether the emulator or the client SDK** loses a watch target's update when the target is added about
  150 ms before a commit. `openedAt` now gives the timing; for the scratch probe, see its section.
- **Where the gRPC framing desync happens:** grpc-js 1.9.16, Node's HTTP/2, or the emulator. And whether the
  shared HTTP/2 connection makes it more likely.
- **Whether a silent stall** (no SDK line) exists. It is plausible, given the `ca9` assertion is the loud
  mirror of the same bookkeeping, but it was not seen.
- **Which device an SDK log entry belongs to.** Entries carry the worker and the stream id, not the device;
  the screens' `heardAt` makes the match.

# Lane: why the Graph Feature Rush job fails now and then

Branch `claude/lane-rush-driver-root-cause`, cut from `main` (9d03545cc).
The job is `Student Pass 3 Emulator Journeys / pass3-graph-feature-rush`
(`.github/workflows/student-pass3-emulator-journeys.yml`, step "Graph Feature
Rush played whole": `node tests/browser/graphFeatureRushGame.mjs`).

Nothing here is deployed, nothing writes to production data, and no workflow
file was changed. Everything ran against the Firestore emulator.

## The short answer

Two different things failed, and a third followed from the second.

| What CI showed | Cause | Whose |
| --- | --- | --- |
| `kinds-on-phones` could not see "Create a challenge" (run 49924071462) | **Proven.** The scenario before it (`inequality-phones`) threw and left its lobby as the teacher's one active challenge, and its pages open. The next teacher page opens on that lobby. | Driver. Fixed. |
| `two-player-grand-prix`: one console error, "400 (Bad Request)" (PR #799, run 49891388504, attempt 1) | **Probable, mechanism shown, not seen in the wild.** A batch of the phone's last taps reached the server after the round's 0.75 s grace, so the server refused it as "time is up". The page handles that without a word, but the browser logs a 400 and the driver counted it as an error. | Driver (it should not call this an error). Product behaves as designed. Fixed. |
| `inequality-phones`: Start Challenge disabled for 30 s (run 49924071462) | **Not established.** What is known is below. | Unknown. The driver now says why next time. |

No defect that a student or teacher would see was found. The product's
behaviour in all three is as designed, with two observations at the end for
the lead to judge.

## What the evidence says

### 1. `kinds-on-phones`: a consequence, proven

`createRush` waits for the text "Create a challenge". The teacher page shows
that form only when the teacher has no active challenge
(`liveChallengeTeacherActive/{email}`). `inequality-phones` had created a
lobby and then thrown at `startGame`, so the lobby stayed active and the next
scenario's teacher page opened on it. The job log shows nothing else wrong in
`kinds-on-phones`.

Shown by running it: a scenario forced to throw in its lobby, then a second
scenario that creates a lobby. Before the fix the second one cannot create;
after it, it does (`run` in `graphFeatureRushGame.mjs` cancels the lobby
through the real `cancelLiveChallenge` and closes the pages that scenario
opened).

### 2. The 400 on the phone

The bridge (`graphFeatureRushGame.mjs`) answers **every** refused callable with
HTTP 400, whatever the code. Chrome logs "Failed to load resource: the server
responded with a status of 400 (Bad Request)" for each. The driver's
`IGNORABLE_CONSOLE` did not match it, so one refused call of any kind was a
finding. The CI line had exactly that text and nothing else (no "Could not
join", no "Round stopped taking answers", no "Round could not be opened"), so
the refused call was one the page handles silently. There are two such calls
on a student's phone:

- `submitGraphFeatureRushAttempts` refused as late. `GraphFeatureRushRound.jsx`
  (`flushRef`, ~line 575): a refusal that is "time up" stops sending and logs
  nothing. The server refuses with `deadline-exceeded`, reason
  `arrival_window_expired`, when a batch arrives more than
  `SUBMISSION_ARRIVAL_GRACE_MS` (750 ms, `functions/shared/liveChallengeParity.mjs:97`)
  after the end (`functions/liveChallengeFunctions.js`, `submitGraphFeatureRushAttempts`,
  `timerAcceptsArrival`).
- `calibrateLiveChallengeClock`, whose failures `LiveChallengeStudent.jsx`
  (~line 1040) swallows and retries.

**Shown:** with the page's send held 900 ms (`window.__mmBridgeDelayMs`, the
harness's own hook) and a last tap 450 ms before the end, the server refuses
that student's batch as `deadline-exceeded (arrival_window_expired)`, the page
says nothing, and the student's console holds exactly one line: the bare 400.
That is the CI line.

**Why it can happen on a slow runner:** a tap is held 0.7 s (`COALESCE_MS`) and
at the buzzer whatever is queued goes at once; but a batch already in flight
holds the next one until it returns. Two calls in a row that each take more
than about 0.4 s at the buzzer put the last batch past 0.75 s. The driver also
plays up to the end: `playUntil` stops starting graphs 1.5 s early, but a
graph started just before that goes on tapping for as long as its targets take
(each tap 90 ms plus the browser's time), and the phone is the slow device.

**Not shown:** that this is what happened in CI. The job keeps no report, and
nothing printed the refused call. Across the full runs here, with the machine
loaded, the median submit took 64-93 ms and the 95th percentile 134-235 ms, and
no call was refused, so the event is rare: it needs a stall of the machine of
half a second or more at the buzzer. A refused `calibrateLiveChallengeClock`
(an emulator transaction that failed) would look the same in CI's log and
cannot be excluded.

**What changed:** `tests/browser/support/lateRushBatches.mjs`. A 400 is
excused only by a refusal the bridge gave *that student's*
`submitGraphFeatureRushAttempts` with code `deadline-exceeded` and a server
reason that says time is up, one refusal for one 400 (the same rule
`lineGraphGame.mjs` uses for its end-of-game 400s). Every other 400, every
other refusal (a join, a clock check, a round that would not open) and every
other console error is still a finding, and now names the call. The excused
batches are printed and kept in `report.json` notes, so a run that has them
is visible. `tests/platform/rushDriverLateBatches.test.mjs` pins both sides; I
broke the rule three ways (drop the call-name test, drop the reason test,
return the driver to a bare count) and each turned it red.

This is a judgment call, not a mechanical fix: it narrows what the driver
treats as an error for one named, designed refusal. If the lead would rather
the driver prevent the late batch instead of excusing it, the alternative is
to stop tapping earlier (a `playUntil` margin of 3 s) which costs a little
play time but does not remove the case, because a stall at the buzzer can
still delay the last batch.

### 3. Start Challenge disabled for 30 s

What the log establishes:

- The button was `<button disabled data-mm-primary-action="start">Start
  Challenge</button>`. In the lobby it is disabled when `joinedCount < 1` or a
  lifecycle command is running (`hostPrimaryAction`, `challengeShellModel.js:354`;
  `controlBusy`, `LiveChallengeTeacher.jsx:665`). Nothing had been pressed, so
  `controlBusy` was false: **the teacher's list of joined players was empty
  for 30 s.**
- That list is the room's public `players` collection (`watchLiveChallengePlayers`),
  filtered by `joined !== false`. A public row exists only after
  `joinLiveChallenge` succeeds (the create writes none). So either neither
  phone's join landed in 30 s, or it landed and the teacher's listener never
  delivered it.
- Both phones had **reached the lobby card**: no "never reached the lobby"
  finding was logged before the throw. That proves nothing about the join: the
  card's "You are in as" comes from the invite alone (`StudentLobbyCard`,
  `alias={invite.alias}`), and when the join is refused it still shows, with
  "0 players in" and the error sentence under it (shown with a forced refusal).
- `inequality-phones` is the first scenario to use the `phones` class, so
  those two students had no invite before this room.
- The job's other scenarios, before and after in the same job, joined fine.

What I tried, and saw nothing (all with the machine loaded by 4-6 busy loops
on 4 cores, so slower than the runner):

| Run | Result |
| --- | --- |
| `inequality-phones` and `kinds-on-phones` alone, 3 times | Start enabled every time (the scenario then fails here for a font reason, below) |
| The whole file, 6 times (one with a cold Vite cache), the machine kept busy by 4-5 busy loops | Start enabled every time; no refused call; the only finding each time was the font one below. Median submit 64-116 ms, 95th percentile 134-328 ms |
| A lobby loop: new class and new students each time, same two phones and game, Create Lobby, wait for Start | 60 of 60 enabled; the same loop re-using one class, 25 of 25 |
| Emulator paused 12 s after the lobby was shown | Start enabled within 60 ms of the resume (the joins had already landed, so this says little) |
| A cold Vite cache (`node_modules/.vite` removed): does Vite re-bundle and reload pages mid-run? | No: nothing but "scanning dependencies" in its log |

Read, and found sound: the join (`joinLiveChallenge`: it reads the invite, the
private player and the room in one transaction; the invite and the private
player are written in one batch, so a student cannot see an invite whose
private row is missing); `configureLiveChallengeExperience` (merges, does not
clobber `joined`); the student's auto-join effect (a refusal named
permission-denied / failed-precondition / not-found / invalid-argument stops
it for the room, anything else retries at once).

So I can say what it was **not** (not a pressed command, not Vite reloading,
not a missing private row) and what it **could** be, in the order I would
look:

1. Both joins refused or failed. The student's console then holds "Could not
   join the Live Challenge" and the screen the error sentence; the bridge
   record names the code.
2. The teacher's listener got nothing: the Firestore web client reports "Could
   not reach Cloud Firestore backend" and serves an empty cache while its
   stream to the emulator is down; `IGNORABLE_CONSOLE` already hides that text.
   Then the server holds two public players and the teacher shows none.
3. A stall of the emulator or the runner longer than the 30 s.

The new report tells these apart in one run (below). I could not make any of
them happen.

## What I did to the driver

1. **Commit 302b80b1, diagnostics.**
   - The bridge keeps every refused call (name, who, the shape of what it sent:
     keys and types, no values, the code, the server's reason and words, when),
     prints it as it happens (`  ! joinLiveChallenge refused for …`) and writes
     the list to `report.json` (`refusedCalls`).
   - A console-error finding carries the last refusals.
   - `startGame` waits for the real condition (the button enabled) and, if it
     is not enabled in 30 s, throws with: the room's status and its public
     players on the server, the button as drawn, the lobby's count, the
     teacher's console and each student's console (errors and warnings, which
     the driver does not count), the first 240 characters of each screen, the
     refused calls and the last 8 calls.
2. **Commit a1349d96, the fix** for what is established: the late batch's 400
   is named and excused only as above, and a scenario that throws no longer
   strands the next.

Shown with a forced refusal of `joinLiveChallenge`: the report names both
refused joins, shows `serverPublicPlayers: []`, the lobby count and each
student's screen ("YOU ARE IN AS … 0 players in") and console.

## The job kept no report (workflow change, made with the lead's go-ahead)

The driver writes `report.json` and screenshots to `/tmp/graph-feature-rush-shots`
(`RUSH_SHOTS`), and the job never uploaded them. This step now follows
after the "Graph Feature Rush played whole" step in `pass3-graph-feature-rush`:

```yaml
      - name: Keep the report and screenshots
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: graph-feature-rush
          path: /tmp/graph-feature-rush-shots
          retention-days: 14
```

(`always()` is right for an upload, per AGENTS.md; the same step is in
`accessibility-certification.yml`.) Even without it, the stuck-lobby report and
the refused calls are now in the job log itself.

## Observations for the lead (not changed)

- **A real student's last taps.** A tap is held 0.7 s and the grace is 0.75 s;
  the buzzer flushes the queue, but a batch already in flight delays it. On a
  slow connection or a cold function instance, a student's last taps can be
  refused as "time is up" while they felt on time. The page says so
  ("Time was up before your answer arrived, so it was not counted") and the
  taps are dropped. That is the design; I did not touch it.
- **"You are in as" does not mean joined.** If the join is refused the card
  still shows, with an error sentence and "0 players in". The driver's
  `waitForText(student, 'You are in as')` therefore does not prove a join. I
  left those checks as they are; the stuck report covers the consequence.

## What I could not establish

- The cause of Start staying disabled. No run here reproduced it.
- That the 400 in PR #799's run was a late batch and not a refused clock check.
- How often either happens in CI. What exists: of the CI runs that ran this
  job in the last 40, the first attempts of two failed (jobs started 20:00 and 23:11
  UTC on 16 December) and one passed; both failed runs passed on re-run. The
  nightly standalone workflow was green 49 times in 50 (the one red, 8
  November, was the runner image: "Playwright does not support chromium on
  ubuntu26.04", four jobs at once). So the failures are new in the CI
  workflow's own runs; I found no change that would cause them (I read the
  recent Live Challenge commit of 15 December, slice L, for added work in the
  join and submit paths; I saw none, but I did not measure it).
- Why the local run of `inequality-phones` fails here ("no prompt of one line
  and one of two came": every prompt took one line). That is this machine's
  fonts, not CI's (`tests/browser/support/ciFonts.conf`); not touched.

## What I ran, and what I did not

Ran: `npm ci` and `npm --prefix functions ci`; `npm run lint` (exit 0, my files
clean; the warnings that print are in other files); the eleven platform tests
that read this driver as text, and the new one (172 tests pass:
`emulatorTransactionRetry`, `graphFeatureRushReconnectingBar`,
`graphFeatureRushScreens`, `liveChallengeDriverEmulator`,
`liveChallengeDriverFinish`, `liveChallengeFeedbackHoldsStill`,
`liveChallengeKindsHoldStill`, `liveChallengePhoneBarDrivers`,
`liveChallengePhoneHoldsDrivers`, `liveChallengeRoundBars`,
`pass3BrowserDriversInCi`, `rushDriverLateBatches`); the driver itself against
the Firestore emulator, the runs in the table above.

Did not run: `npm run test:platform` as a whole, `test:rules`, `build`,
`build:firebase` (nothing but the driver, a support file and a test changed;
no product code). I did not run the job on GitHub Actions.

## Status of the three failures

The third (Start Challenge disabled 30 s) stays **not established**. The ordered
list of likely causes is under "Start Challenge disabled for 30 s"; the next CI
failure's printout and the uploaded report.json should settle it.

## 2026-12-17: the calculator and worked-solution flakes (FLAKE patch)

Two browser jobs each failed once and passed on re-run: `student-runtime-2` (`graphingCalculatorDesmos.mjs`, a typed `y` dropped) and `pass3-student-screens-2` (`afterLastMiss.mjs`, "phone products: 1 blank"). There was no third (the lead's miscount of the Rush failures of 16 December).

- **A typed `y` dropped: a driver defect, shown.** The calculator moves the focus into a row it has added or opened on the next animation frame (`GraphingCalculatorPanel.jsx`, `focusLine`). The driver pressed Enter and typed at once, so a late frame sent the first key to the row that was left (`'≥-x+4' !== 'y≥-x+4'`). With every frame held back 120 ms the driver fails at that line with its wait taken out and passes with it. The same sweep found five more places with the same race (the Enter in the twenty-line loop, `add()` waiting for *some* row to have the focus, the focus read after Remove line, and two places the assignment driver opens the panel and types); each now waits for the real condition. `tests/platform/calculatorDriversWaitForFocus.test.mjs` keeps the waits.
- **Left alone, and why.** (1) Product: a student would need to type within one frame of Enter; if the owner wants it hardened, focus the new row in a layout effect when it mounts, not in `requestAnimationFrame`. (2) `graphingCalculatorDesmos.mjs` still fails at the Graph settings message ("The smallest x must be less than the largest x.") when every frame is held back 250 ms, though not at 120 ms. It is not a keystroke race I can name and I did not chase it.
- **"1 blank": not established.** The check already waits 3 s per formula and a 120 ms wait was raised to 3 s once before for the same symptom. It did not reproduce (40 of 40 runs with no blank formula under load; no formula node replaced after it was shown). The finding now names the blank formula (text, size, attached, MathLive's render part, on screen) and the page's console. The assertion and the wait are unchanged.

# launch-finish-waits-for-standings.patch

From lane `claude/lane-ci-repair`, 23 December 2026, night job 1 from the integrator: the test
that fails at random, "Graph the Line Sprint, 30 students … a screen needed the final standings
repair after a normal finish (a lost delivery)" (#913 and #902, passed when run again).
Tests and test harness only; no product code. Nothing here is applied to main.

**This is the second cut.** It replaces the first (sha256 `6b50ea39…`, on `e9327740c`, tree
`89ad16ddb…`, in this branch's history at `be5e959c6`), which audit four judged "take with
changes": the cause right, the wait with a gap. Both changes it asked for are in; see "Second
cut" below.

| | |
| --- | --- |
| Base commit | `c9734b4b6bbe8f636b7e0d7e190248f4752cd60f` (main) |
| Tree after | `b871387fcded84c069d215c5d841b2516b918524` |
| sha256 of the patch | `d7502b7a390b550eb7e736729184f48626d63a9bd255e35459d5aa83c0520638` |

```
sha256sum slice-patches/launch-finish-waits-for-standings.patch
git checkout c9734b4b6bbe8f636b7e0d7e190248f4752cd60f
git apply --index slice-patches/launch-finish-waits-for-standings.patch
git write-tree          # b871387fcded84c069d215c5d841b2516b918524
```

## Second cut (23 December 2026, after audit four)

**1. The gap.** The first cut waited only for screens whose standings listener was already
attached. In a question-set game a screen attaches when it hears the round close; until then
it has no listener, the wait passed it over, and it attached as the finish committed: the same
race. Audit four measured it: 1 trial of 40 still lost the final on 16 clients.

Now a screen is also waited for when the server's room says the round has closed and the
screen's own room is not yet closed on that round at the server's version. The wait reads the
server's room on every poll (`room: () => roomOf(roomId)`, required). Where the server has the
round open (Graph Feature Rush finishes that way) nothing more is asked.

**2. The timestamp.** In "a screen that never hears the final standings", `finishSentAt` was
taken before the new wait, so the wait counted towards the time the screen took to show its
final and made the lower limit easier to meet. It is now taken after the wait, on the line
before the finish, and a test pins that.

**The emulator race with the exact rule shipped** (`race.mjs` with `WAIT_SHIPPED=1` imports
`waitForStandingsHeard` from the checkout; 30 web clients, 60 trials each way):

| | Trials with at least one client that never heard the final |
| --- | --- |
| Finish 0 to 60 ms after the close | 24 of 60 |
| Finish after the shipped wait | 0 of 60 |

One thing that run showed besides: the room document's own listener can be caught by the same
emulator fault. In a first try, three clients whose room listener was 150 ms old when the round
closed never heard the close in 15 s, and the wait failed naming them ("close not heard")
instead of going on. `race.mjs` now lets every client hear the room once before it closes the
round, so the trial measures the standings listener alone.

**Checks on the second cut** (worktree of `c9734b4b6` with the patch): the platform test 13 of
13; 20 planted faults each red (each part of both rules, the wait's ends, the room reader
missing or unread, the wiring in both certifications, the timestamp moved back above the wait,
the repair assertion, the record); 58 tests that pin these files pass; Graph the Line
certification 4 of 4; Live Challenge certification 11 of 11; lint passed. Not run: the full
platform suite, a CI runner.

The numbers under "The cause" and "Checks run" below are the first cut's, as they were.

## The cause: the Firestore emulator, not the product and not the web SDK

**What CI showed** (jobs 157903072785 on #913 and 157902780106 on #902, both attempt 1): one
screen of thirty, a different one each time (`ll-sprint-s08`, `ll-sprint-s28`), neither of them
the device that goes offline, the one that reloads or the late joiner, with
`{"asked":1,"read":1,"applied":1,"lostFinals":0}`. So that screen heard the room finish, waited
2.5 s, asked, waited 5 s more and read its final from the server: the final standings never
reached its listener.

**What the server does.** The finishing transaction writes the room's `finished`, the final
standings and every student's own final together (`functions/liveChallengeFunctions.js`,
around line 2198 to 2243). Nothing is written late.

**What the screen does.** In a question-set game the screen opens its standings listener when
the round closes. The Sprint scenario finishes the match a few hundred milliseconds after the
close.

**The fault, isolated** (`slice-patches/emulator-listen-race/race.mjs`, the emulator alone, no
product code): 30 web SDK clients each listen to a room document; the server closes the round
(room and standings in one commit); each client then adds a listener for the standings
document; 0 to 60 ms later the server finishes (room and standings in one commit).

| | Trials with at least one client that never heard the final | Clients that never heard it |
| --- | --- | --- |
| Finish 0 to 60 ms after the close | 19 of 60 | 217 of 1,800 |
| Finish once every client's standings listener has delivered | 0 of 60 | 0 of 1,800 |
| The same, 0 to 60 ms after, with server SDK clients | 0 of 12 | 0 of 360 |

- The update is lost, not late: after 20 s a losing client still had not heard it. One more
  write to the same document reached every losing client.
- The client's own wire log (`setLogLevel('debug')`) shows it is never sent. A losing stream
  received the pre-finish document about 400 ms after its `addTarget`, at a moment when other
  streams had already received the final, and then no further change. A winning stream received
  the pre-finish document within 20 to 130 ms, then the final.
- With one client, 40 trials lost nothing: it needs many clients adding a listener at once.
- The server SDK opens a stream per listener; the web SDK adds the listener to the stream it
  has. Only the second loses.

So: `cloud-firestore-emulator-v1.19.8.jar` (firebase-tools 13.35.1), given a listener added to
an open Listen stream while it is busy, can answer with the document as it was before a commit
that has since landed, and never send the committed change.

**In the real scenario** the margin is thin, not absent. Measured here on the unmodified Sprint
scenario under CPU pressure, three runs: a listener's first delivery came 1 to 55 ms after it
was attached, and the finish was heard 380 to 550 ms after that at the least. A reply held up
by half a second on one stream is enough.

**What I could not do:** make the real certification fail here. It passed 18 times in a loop
under CPU pressure with a diagnostic build, and 3 more measured runs. The link from the
isolated fault to the CI failures is the matching signature (one ordinary screen, the final
never delivered, the repair's read finding it on the server) and the margin above, not a local
red run of the real test.

**Whether real Firestore does this** I cannot test from here. The product already expects a
lost final and repairs it (`challengeFinalRepair.js`, from #867); if the real service has the
same race, a student in that position waits about 7.5 s for their final place. Worth knowing;
not changed here.

## The fix

The certifications finish a match only once every screen's standings listener has delivered
since it was attached. That removes the window in which the emulator loses the change. It is a
condition, not a pause or a retry: it returns as soon as it holds (in the three measured runs
every listener had delivered within 55 ms), and it fails, naming the screens, if a listener
has delivered nothing in 15 s.

- `tests/integration/support/screensHeardStandings.mjs` (new): `standingsNotYetHeard` (which
  screens are still waiting: on the room, online, not frozen, listener attached and silent) and
  `waitForStandingsHeard`.
- `tests/integration/support/liveChallengeSimStudent.mjs`: the device reports
  `standingsHeard` (none, attached and silent, or heard), and keeps the last 16 things it heard
  about the finish (`finalHeard`: listener attached, each standings snapshot's kind, the room
  finishing, each repair step), each with its clock time.
- Both certifications: the wait before every `finishLiveChallenge` (3 in Graph the Line, 5 in
  Live Challenge). The assertion that no screen needed the repair is unchanged, and a screen
  that did now prints what it heard, so a later failure says whether the final was delivered.
- `tests/platform/launchFinishWaitsForStandingsListeners.test.mjs` (new, 8 tests).

Nothing is skipped, retried or made shorter. The scenario that keeps a final from a screen on
purpose still checks the repair itself.

**What the wait gives up.** Finishing while a listener's first answer is still on its way is
no longer exercised against the emulator. On the emulator that case tests the emulator.

## Checks run, on a worktree of the base with the patch applied

| Check | Result |
| --- | --- |
| Patch applies to a pristine base | yes; tree `89ad16ddb…` |
| New platform test | 8 of 8 |
| Planted faults | 14 (each condition of the rule; the wait returning early, never failing, sleeping the wrong time; the device always saying heard; a finish without the wait in each certification; the wait after the finish; the repair assertion removed; a repair step not recorded; the record unbounded), each red. One first spun for ever instead of failing; the test now bounds it. |
| Platform tests that pin these files (53) | all pass |
| `npm run test:line-graph-launch:emulator` | 4 of 4, twice |
| `npm run test:live-challenge-launch:emulator` | 11 of 11 |
| `npm run lint` | passed |

Not run: the full platform suite (five files under `tests/`, none read by other tests beyond
the 53 above); the other emulator suites; a CI runner.

## To repeat the emulator measurement

```
cd slice-patches/emulator-listen-race
npx firebase emulators:exec --only firestore --project demo-race --config firebase.json \
  "TRIALS=60 DELTAS=0,5,20,60 WAIT=2500 node race.mjs <path to a checkout with node_modules>"
# add WAIT_CURRENT=1 for the fix under trial, CLIENT=admin for server SDK clients,
# NUDGE=1 to write once more to a losing document, DEBUG_SDK=1 for the wire log
```

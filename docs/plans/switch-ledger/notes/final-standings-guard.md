# Final Standings guard (lane line-graph-launch-timeout)

Slice `slice-patches/FINAL-STANDINGS-GUARD.patch`, on main `8edb985`. Owner's yes of 2026-12-21, 21:22 UTC
("Yes to q106 109 and 110", relayed by the integrator; the lead's Q110, build only).

All five hunks are box **(d) a fix**.

**The fault.** A student's screen pauses its standings listener while a question-set round is open, and opens it
again when the round closes. In the Graph the Line launch certification, one screen opened it at the last
round's close, about 150 ms before the finish:

- its first snapshot was the round's close;
- the finish's update never reached it, while the server held the final;
- so the finished view said "Loading your final place…" over an empty board until a reload.

The one repair the screen had, `ensureLiveChallengeFinalStandings` after 2.5 s, finds the server's final
current and writes nothing (`functions/liveChallengeFunctions.js`, `existing: true`), so nothing new arrived.
See `docs/handoffs/lanes/line-graph-launch-timeout.md`.

**The fix.** `src/platform/liveChallenge/challengeFinalRepair.js`, with the same condition as before
(`finalMissing`: finished, both listeners heard since attached, no final):

1. The same call, after the same 2.5 s.
2. If the screen still waits 5 s after the call answers, whatever it answered, one read of the final from
   the server. The screen takes it only if it is final.

Each step runs at most once per room. A final that arrives meanwhile stops both steps. Leaving the screen ends
them.

**Why the read is a query, not `getDocFromServer`.**

- In `@firebase/firestore`, a one-time read of a document is answered from the view of a listener already
  open on that same document (the event manager shares the query), with no request to the server. The
  screen's standings listener is open on `standings/current`, so `getDocFromServer` would hand back the same
  stale snapshot.
- The read (`challengeFinalStandingsRead.js`) is the query `standings where kind == 'final'`. The SDK opens a
  new watch target for it, and the server sends the document as it is now.
- Measured against the emulator with a listener open on `standings/current`:
  - `getDocFromServer`: 0 new watch targets, 2 ms;
  - the query: 1 new target (`structuredQuery` on `standings`, `kind == 'final'`), 72 ms, returning the final.
- This is held by `tests/rules/liveChallengeFinalStandingsReadRoundTrip.test.mjs`. With the listener open, the
  screen's read must send exactly one watch target of its own, a query on `standings`, and return the final.
  `getDocFromServer` is the control there: it sends none, which shows the count can see a read that never
  reaches the server.
- The integrator's ruling (B1) named the query `documentId() == 'current'`. This slice filters
  `kind == 'final'` instead, then takes only the `current` document. Either way it is a query on `standings`,
  which opens its own target. The reason is the first load. `documentId` is a Firestore export nothing in `src`
  uses today. Built both ways (`vite build`, same tree otherwise):
  - with `kind == 'final'`, the Firestore SDK chunk on every first-load path (`index.esm-KB94E4I5.js`,
    380 KB) is byte for byte main's, with the same hash;
  - with `documentId()`, that chunk changes (+3 bytes, a new export, a new hash), and 16 first-load files
    change with it;
  - so every returning user would download the 380 KB SDK chunk again after the deploy.

**What B1 still rides on.** The read is a query, so the SDK answers it through the same watch stream as every
listener: it opens a watch target, waits for the server to say the target is current, then closes it. It does
not share the stale listener's view, and the test above proves that. But if the watch stream itself is what
lost the finish (a stream that is stuck, not a single dropped update), the read waits on that same stream.
Then it either answers late or never answers, and the screen keeps "Loading your final place…" as it does
today. No sighting of that is known. Only B3, below, avoids the watch path.

**B3, a proposal (not built).** The call the screen already makes, `ensureLiveChallengeFinalStandings`, already
reads the final snapshot and the student's own summary (`existing`, `existingSummary`) before it decides there
is nothing to write. B3 returns what it read, and the screen applies it:

- **Server** (`functions/liveChallengeFunctions.js`): on `existing: true` (both paths) and on `repaired: true`,
  add the final standings and, for a student, their own final summary to the result.
  - These are the same two documents the rules already let that caller read, so nothing is widened.
  - `publishedAt` is a server Timestamp. It goes out as `publishedAtMs` only (the field already exists) so the
    callable's JSON is plain.
  - The district stamp fields stay out.
  - Rank privacy is unchanged. Only a current-version snapshot is ever returned, the one with the top rows
    and never every seat's rank, because an older snapshot is rewritten first. The returned summary is the
    caller's own.
  - About 15 lines. The callable's integration tests (`tests/integration/liveChallengeStandings.test.mjs`)
    gain the returned payload, about 40 lines. `tests/platform/liveChallengeRankPrivacy.test.mjs` gains a
    source assertion that only those two documents are returned.
- **Client:** in `challengeFinalRepair.js`, if `ensure` answers with a final, hand it to `onFinal` at once
  and skip step 2. The screen applies the summary too, which B1 cannot, because students may not list
  summaries. About 15 lines, and about 5 unit tests.
- **Rollout:** an old screen ignores the new fields. A new screen with an old server gets no final from the
  call and falls back to B1's read. Functions deploy first.
- **Cost:** the call's answer grows by one standings snapshot (the top rows, a few KB at most). There is no
  new read, because the server reads both documents today.
- **Size:** about 75 lines with tests, and a functions deploy. No rules change, no new callable, nothing on the
  first load.

**What does not change.**

- **A normal finish:** no timer, no call, no read. Held by the unit tests, and by every launch scenario's new
  assertion that no screen needed the repair.
- **The first load:** every first-load file is byte for byte main's apart from hashed chunk names and the build
  time. The two modules load only with LiveChallengeStudent's lazy chunk.
- **The rules:** `firestore.rules` is unchanged. The standings rule is `allow read` for the room's audience,
  which covers the query (`list`). This is held by `tests/rules/liveChallengeFinalStandingsReadRules.test.mjs`,
  which also shows the read is no wider than the listener's `get`.
- **No callable is added or changed.**

**Tests.**

- `tests/platform/liveChallengeFinalStandingsRepair.test.mjs`, 14 tests (12 in the guard patch, 2 added by the
  follow-up `GUARD-DISPOSE-IN-FLIGHT.patch`):
  - the two steps with a held clock;
  - the #867 shape with and without step 2;
  - at most once;
  - none on a normal finish;
  - the query's shape;
  - the screen's wiring.
- Mutations, each restored, each red:
  - step 2 removed;
  - the once-only guard removed;
  - reading after the final arrived.
- Added after audit four's advisory, in the follow-up patch:
  - leaving the screen while the read is on its way: the final it then answers is never handed over (red when
    the read's `!disposed` check is dropped, the one mutation that audit four found green);
  - leaving the screen while the call is on its way: its answer starts no read. This is red when both
    call-side checks are dropped (the call's `stillWaitingIn`, and `arm`'s `disposed`). Either one alone
    still holds it.
- `tests/rules/liveChallengeFinalStandingsReadRules.test.mjs`, 5 tests. Red when the standings rule is narrowed
  to `get`.
- `tests/rules/liveChallengeFinalStandingsReadRoundTrip.test.mjs`: the read is a real round trip with the
  listener open. Red when the read is `getDocFromServer` of `standings/current`.
- `tests/integration/liveChallengeLaunch`: a new scenario, "a screen that never hears the final standings".
  One device's profile keeps the final from its screen. Its screen shows it from one call and one read, at
  least 7.5 s after the finish, and no other screen asks for anything. It goes red with step 2 removed, or with
  the simulator not running the repair.
- **The simulator** (`tests/integration/support/liveChallengeSimStudent.mjs`) runs the screen's own repair on
  each device's own connection. So a real lost delivery would now be repaired inside the finish waits. Every
  finish in both launch certifications therefore asserts that no screen needed the repair, and fails, naming
  the screen, when one did. A planted lost final turns the quiet-host scenario and Graph the Line Classic red
  with that message. No assertion or wait was loosened.

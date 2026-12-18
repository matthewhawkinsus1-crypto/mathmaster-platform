# Restroom pass: making "closed at the bell" reachable (S18 and S27), a proposal

A proposal only. Nothing here is built. It touches one existing server function and adds none: no new function, no rule, no index.

## What is missing today

#775 has two states for a student still **waiting in line** when passes stop:

| State | When | The student's words (`functions/shared/restroomPass.mjs`) |
| --- | --- | --- |
| **S27** | The last no-pass minutes begin (the window goes from `open` to `afterClose`) | "Passes are closed for the rest of class. Your request was closed and your pass was not used. If you need to go, ask your teacher." With **Emergency**. |
| **S18** | After the period: the window answers `notInSession` while the student is still waiting | "Class is over. Your request was closed." |

Today nothing closes a waiting request when passes stop. The teacher's **Approve** already refuses outside the window (`decide`, "Passes are not open now."). So the request just sits in the line, open, until the nightly job closes it as `closedAtBell` at 2:41. Meanwhile the student's card keeps saying "You are number 2 in line." That is why step 3 never shows S18 or S27 (`restroomPassStep3.test.mjs` names them as not reachable).

`restroomPassStep2.test.mjs` now pins today's behaviour, so the change below would show as a deliberate change of those tests:
- a request waiting after the period (`notInSession`), and on a weekend, stays waiting, Approve refuses it, and the nightly job closes it;
- a request waiting into the last no-pass minutes (`afterClose`) stays waiting, and Approve refuses it;
- when the bell times are unknown (`timesUnknown`), nothing closes and Approve is allowed;
- a class turned off while a student waits answers "off" to the student, and the nightly job closes the request.

**There is no "period ended" state.** After the period, `passWindow` answers `notInSession`, with no `endsAt` (`restroomPass.mjs`). A student cannot ask while `notInSession` (S1 offers only Emergency). So a request still waiting while the window answers `notInSession` is one whose period has ended, that day or a later one.

## The smallest change

**One function: `restroomPassState` (function 1; `studentState` in `functions/lib/restroomPassStore.js`).** It already runs in a transaction, already reads the class's open requests and the student's own (`mine`), and already works out the window on the server's clock (`windowNow`).

Add, inside that transaction:

1. Read the class's line (the board) with the other reads, before any write, as `leaveLine` does: a transaction makes all its reads first.
2. If the caller's own open request is **waiting**, and the window answers `afterClose` (S27) or `notInSession` (S18):
   - close it: `status: "closedAtBell"`, `open: false`, `updatedAt`. This is the value the nightly job already writes, so the record's shape, the data map and the history are unchanged;
   - delete its ticket, as every other close does;
   - rebuild the class's line (the board) without it, from the board read in 1, as `leaveRestroomPassLine` does.

   Nothing closes in any other window:
   - `timesUnknown` never closes, and Approve stays allowed: the bell times are not known, so the pass does not guess;
   - `open` and `beforeOpen` never close.
3. Answer with one new field, `closed: "S27"` or `closed: "S18"`, in that answer only. There is no `ticket` and no `requestId`, because the pass is closed. It is the same for a marked student.

**In the browser (this lane, no server change):**
- The card already re-works the window every 15 seconds on the server's clock. When the window crosses `closesAt` or the answer's `endsAt` while the student is waiting, it asks `restroomPassState` again. That call does the closing.
- The model shows `answer.closed` as S27 or S18. S27 keeps its Emergency button.

**What it does not touch:**
- No rule: the student still reads only its own ticket, and the server deletes it.
- No index: the class's open requests are already read by class.
- No other function. The nightly job still closes anything left open from an earlier day, for students who were not looking.

## What it costs, honestly

- **Only the student's own request is closed, and only when their card asks.** A student who closed the laptop stays "waiting" in the record until they next open Home, or until the night. The teacher cannot approve them (already refused). In step 4 the teacher's line should show "Passes are closed" rather than a waiting count after `closesAt`, which is a screen rule and needs no server change.
- **A read function now writes.** `restroomPassState` already runs a transaction, and the write is the same close the nightly job makes.
- **With the district's switch off it does nothing.** `restroomPassState` is refused by the switch before the store runs, so a request left waiting when a district turns the pass off mid-class is closed by the nightly job, as today. Passes that are out are not affected by this change. For what happens to them with the switch off, see the turning-on page, section 5.
- **With the class turned off it does nothing.** `classPolicyInForce` answers "off" first, so a request left waiting when the teacher turns the class off is closed by the nightly job, as today (pinned).

## The larger alternative (not recommended now)

Close **every** waiting request in the class at that moment, from whichever call comes first (function 1, or function 6, `decideRestroomPass`, from the teacher's side). Keep each ticket with a closed status, so every student's device sees S27 or S18 live, and let the nightly job delete those tickets. That touches two functions and the nightly job, and changes the ticket's status values. It is better only if teachers report a line that does not empty at the end of class.

## Tests it would need

- `restroomPassStep2.test.mjs`, around `studentState`:
  - waiting at `afterClose` closes as `closedAtBell` and answers `closed: "S27"`;
  - waiting while `notInSession`, after the period and on a weekend or a closed day, answers `"S18"`;
  - `timesUnknown` never closes, and Approve still works;
  - a class turned off mid-wait answers "off" and closes nothing (the nightly job does);
  - the board is read before any write (a transaction that writes first fails in the emulator);
  - a request that is out, or back-claimed, is never closed by it;
  - another student's waiting request is untouched;
  - the board drops the closed request;
  - the ticket is deleted;
  - a marked student's answer has the same keys;
  - with the district's switch off it is refused and writes nothing;
  - two calls at once close it once.
- `restroomPassStep3.test.mjs`: S18 and S27 come off the "not reachable" list, and each is modelled with its words and buttons.
- The browser journey: wait in line, move the clock past `closesAt`, and see S27 with Emergency; past `endsAt`, see S18.

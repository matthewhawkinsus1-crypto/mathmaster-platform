# Log Out waits for the answer a student has just typed

**The owner's yes: Q777 (the wait), Q791 (the words), Q836 (the larger first-load bytes below).** **Audit nine: TAKE, both cuts, nothing owed.** Its first reading, of `d4ea2038a651` and `f542f9c7bbf0`, was take with changes; the changes are in. For the step after track 3 on the launch line, with the other mends that act with no switch. What was found: [WHAT-WAS-FOUND.md](../real-rules-wait/WHAT-WAS-FOUND.md), part 2.

Log Out in a lesson sent the last draft but signed out without waiting, so an answer typed in the last 2.5 seconds was not saved to the server. Now Log Out waits for that save, 2 seconds at most, then signs out whether or not it was saved.

**What a student sees:** the lesson goes at once, as before. If something is still being saved, the screen says **"Saving your work…"**, then the sign-in screen comes. With nothing left to save, and for a teacher, Log Out is as it was.

**If the page goes while it waits** (audit nine's find): in the first cuts, a reload during the wait brought the student's Home back. Now the sign-in is held in that page's memory only from the press on: loaded again, closed, or the lid shut, nobody is signed in, whether or not the sign-in was kept on the device. A save that fails is also really tried again now, up to three times inside the 2 seconds; before, the closing lesson stopped that.

| Patch | sha256 | On | Tree after |
|---|---|---|---|
| `LOG-OUT-SAVES-THE-LAST-DRAFT-on-main.patch` | `5fff6bd7ab15` | main `23f5bdcca7c9` | `0e00e98b0796` |
| `LOG-OUT-SAVES-THE-LAST-DRAFT-on-the-launch-line.patch` | `50f628aac953` | **the fourth step's end, `d2941fbe7e47`** (list at `0efb9ca4b`, 34 to 61) | `383416eaf796` |

The same file also goes on the third step's end (list at `eb49e40c0`): `305e4c9e22f5`. It is placed in a step of its own after track 3; if it does not fit that end, it is cut again.

One or the other, never both: the same change in `src/`, joined by hand only in the workflow file and one ledger file. The held new-view switch (`4d8191449905`) still goes on after it.

## In a real browser, with the real rules

New journey `npm run test:log-out-saves-browser:emulator`, a ninth step of the CI job `real-rules-browser` (seventh on main; the job's limit goes up by as much as the step's, 8 minutes or more).

| | Main | With the patch |
|---|---|---|
| Answer typed, then Log Out at once: on the server | **no** | yes; signed out in about 0.25 s |
| The same answer on another Chromebook | **empty** | there |
| The next student on that page | own Home, nothing of it | the same |
| A save that never gets an answer | signed out | signed out in 2.4 s; the answer is still on that Chromebook |
| The page loaded again 50 ms or 1 s after Log Out, saves stuck | not tried here (audit nine: sign-in screen, 3 of 3) | the sign-in screen; the next sign-in is an ordinary one |
| A sign-in kept on the device, the page closed while it waits, a new tab | not tried | the sign-in screen, both ways the browser keeps it |
| Answer submitted, then Log Out at once | graded once | graded once |

Passing with the patch: on the third step, `shared-device-supports`, `shared-device-sign-out`, `late-sign-in-answer`, `stored-copy`, `real-rules`, `student-first-sign-in`; on main, the four of these it has that were run (`shared-device-supports`, `stored-copy`, `real-rules`, `late-sign-in-answer`).

## First load, built both ways

| Bytes added | As written | As downloaded | In the owner's yes (Q791) |
|---|---|---|---|
| Sign-in, main / third step | 136 / 117 | 57 / 72 | 48 and 27 on the third step |
| Student Home, main / third step | 561 / 537 | 223 / 278 | 384 and 204 |
| Teacher Home, main / third step | 561 / 537 | 222 / 278 | 384 and 204 |

**The mend added to Q791's yes, and Q836 allows it:** on the third step 153 bytes more on Home (74 downloaded) and 69 on sign-in (45). The size check passes on both.

## Checks

- Ledger 0 and lint 0 on all ends; its hunks are boxed (a).
- With the mend taken out, the journey's two new cases turn red, and so does the new test of the retry.
- Journeys: `log-out-saves` on both final cuts. The others on the cut before the last trim of bytes (the same behaviour): on the third step `shared-device-sign-out`, `shared-device-supports`, `late-sign-in-answer`, `stored-copy`, `real-rules`, `student-first-sign-in`; on main the four of these it has that were run.
- On the fourth step's end, with the integrity mark patch on top: `log-out-saves`, `shared-device-sign-out` and `shared-device-supports` pass, ledger 0, lint 0, and Home grows by the same 537 bytes (275 downloaded).
- Related tests there: 4,885, six fail, the built-in AI tests that need the package `@anthropic-ai/sdk`, missing in this checkout.
- Audit nine suggested, not owed, waiting for the change of store before signing out. Not done: Firebase puts both in one queue, so the sign-out's clearing always comes after.
- No test name removed. No full run.

## Not covered

- A session that ends another way, by Log Out in another tab or when the visit's time runs out, does not wait. The answer stays on that Chromebook.
- A Recovery's answers are sent as they are typed, by code of their own; Log Out does not wait for one still on its way. Read in the code, not tried.

# Lane review of a student's Chromebook day (finding 22, SECURE-TEST-NEXT-SAVES-WHAT-IS-SHOWN): why the box

A fix, box d, in one file: `src/components/assessment/SecureExamContainer.jsx`. No server, rules or grading change.

**The fault.** In a secure Test, 77 is typed over 1 and Next is pressed while the page is held up by its own work. A box
reports a key from a timer, and Next ran first: it saved 1 (or 7) and took the question away, so the rest was never
reported. The Test is graded on what was saved. Nothing tells the student.

**The fix.** `move()` (Next, Previous, the question list, Review and submit, Continue to module 2) first waits for the
reports on their way: a timer, then a render and its effects, until two turns in a row bring no new edit. **Bound: 20 turns.**
A quiet page takes two. The wait is before the screen is marked busy, because a tool drops what it reports while busy.

- **`finish()` does not wait.** Its only caller by hand is "Submit test" on the review screen, which a move opened, so no
  box is on screen. Its other caller is time running out, which must not wait.
- Presses during a wait are dropped, so two presses still move one question.
- When the wait ends, a move stops if the Test was paused or ended meanwhile, or time running out is finishing it.

**Beside the Submit fix** (`SUBMIT-GRADES-WHAT-IS-SHOWN`, finding 1): independent. Different files, either order. That fix's
wait lives inside `QuestionEngine.jsx` and is not exposed; this one is written for this screen (it counts draft revisions
and has a timer in every turn, because a tool reports through a second timer), so it is not a copy.

**Proof.** `tests/browser/secureTestSavesWhatIsShown.mjs`, new: the real screen over the sandbox service, real key and mouse
events in a 600 or 800 ms stall. Next, Previous, Review and submit, the question list, a tool item, the released record, and
two presses. Red on main (nine failures), green here. `tests/browser/secureExamNavigationMain.jsx` gains one reader for it.

Mutations: no wait, red; no timer in a turn, red. Three survive: no render in a turn; no look at the Test after the wait; no
guard against a second wait. The first is kept because a tool reports after a render and an effect, the other two because
they cost nothing and keep a move from running over a Test that has just ended.

On the emulators (real server code): main 0 of 12 kept, with the fix 12 of 12. With 77 typed and not yet reported when
something else happens, once each, main then fix:

| | `main` holds | With the fix |
| --- | --- | --- |
| The teacher pauses, then resumes | 1, with 77 in the box | 77 |
| Offline, then back online | 1 | 77 |
| The teacher submits the Test | 1 | 1 |
| Time runs out, Next pressed | 1 | 1 |
| Time runs out, Next not pressed | 1 | 1 |

The pause, offline, submitted and time-up screens came up within a second with the fix. The last three rows are not this
patch's: the server takes nothing after the end (finding 19).

## To run the emulator proof again

The committed test runs over the sandbox service. The emulator drivers are on the lane's branch
(`claude/lane-review-student-chromebook-day`), in `docs/handoffs/lanes/review-student-chromebook-day/rig/`; its `README.md`
starts the emulators, builds the app and serves it. `RIG_ORIGIN` picks the build. Before each of the
first two, `node seedTestForAll.mjs`.

- `node testNextStale.mjs 910001 4 earlier,600,1,400 first,600,1,400 whole,800,1,400`: 77 typed over 1, 77 as a first answer,
  and the whole of it inside the stall, then Next; four tries each. The server holds 77 in 12 of 12 with the fix. On `main`
  (student 910003) it holds 7 in 8 and 1 in 4.
- `node testSubmitStale.mjs 910001` (then 910003, 910004): 77 over 1, "Review and submit", "Submit test". On `main` 1 was
  graded, 3 of 3. With the fix 77 was graded, 3 of 3.
- `node testLeaveStates.mjs`: the five cases in the table above, one run each. It seeds its own school.

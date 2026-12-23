# Patches of the "new teacher's first hour" lane: which file is which

None is applied to main by this lane. Details, trees and exit codes: `docs/handoffs/lanes/review-teacher-first-hour.md`, "Patches asked for by the lead". What the owner said is as told by the lead. "Seen by the audit" is about that exact file.

| File | sha256 starts | What it is | Use it? | Seen by the audit | Owner's yes |
|---|---|---|---|---|---|
| `assign-to-class-dead-end.patch` | `3d6f623687d8` | Assign to class (finding 2) | **USE.** It is pull request #922 | Yes: TAKE | Yes, Q203 |
| `assign-to-class-focus-on-1c.patch` | `327429d16548` | The keyboard starts in the first box | **USE**, once #901 and #922 are both in, with their shared record sorted by key | Yes: confirmed, with both trees | Not yet |
| `open-administration-form-f-over-901.patch` | `eddd1a0fd9ed` | Open Administration (finding 3) | **USE**, after #901, never with it | Yes: TAKE | Yes to the words, Q166 and Q170 |
| `new-view-no-class-says-why-BAR-with-check.patch` | `cf44a94db9cb` | No class: the new view says why (finding 51), with the class bar, 34 bytes | **USE** after #901; all gates 0. The integrator's choice under Q224 | Yes: TAKE | Yes, Q224 |
| `weekly-path-no-class-words.patch` | `01d5bf4b5b20` | Weekly Path with no class: new words (finding 52), 0 bytes | **USE**; all gates 0; any order | Yes: TAKE | Yes, Q222 |
| `sign-in-no-firebase-text.patch` | `21b79b2b11f3` | Sign-in shows only sentences written for people (P36), 44 bytes. One loss: see its note about password rules | Waits for the owner's yes; gates 0; any order | Yes: TAKE | **Not yet** |
| `password-reset-no-connection.patch` | `768b568bc2a4` | "Reset password" with no connection promises no email (P39), 19 bytes | Waits for the owner's yes; gates 0; any order | Yes: TAKE | **Not yet** |
| `teacher-form-after-failed-sign-in.patch` | `77177e681e0c` | A teacher comes back to the teacher's form (P41), 9 bytes | Waits for the owner's yes; gates 0; any order | Yes: TAKE | **Not yet** |
| `slow-sign-in-way-on.patch` | `616cca50b6b4` | "Finishing sign in…" offers "Try again" after ten seconds (P42), 93 bytes. It can sign out another open MathMaster tab on the same account, where unsaved work can go; a manual reload does the same today | Waits for the owner's yes; gates 0; any order | TAKE; since then only its note and a comment changed | **Not yet** |
| `assignment-panel-presence.patch` | `27b5f382d742` | A lesson's panel says who is working from any screen (finding 59), 0 bytes | **USE**, a fix, on a main with #908 (`44403d0d1fe9`). The first cut's gates were 0; the lead gates this one | The first cut, `ade47324092d`: TAKE; the code is the same | No new words; the lead decides |
| `sign-in-numeric-error-code.patch` | `4f27de66ba39` | A failure with a number for a code is told, not swallowed (finding 61, first part), 4 bytes over P36 | A fix, right after `sign-in-no-firebase-text`. All gates 0 on `44403d0d1fe9` with it: 22,165 pass, 2 skipped | Yes: TAKE | No new words; the lead decides |
| `sign-in-storage-refused.patch` | `be522d925339` | Sign-in works in a browser that refuses storage (finding 61, second part), no first-load cost | **HELD.** After the one above. All gates and journeys 0 on `44403d0d1fe9` (tree `04c50e502e78`): 22,173 pass, 2 skipped. With P39, join the LoginScreen record | The first cut, `5cc68fd39bc7`: TAKE with one change, made here | **Not yet: one sentence** |
| `worksheet-prints-every-part.patch` | `1ecd338e7887` | The printed worksheet shows every part and choice of a multi-part question (finding 62) | **WITHDRAWN, record only.** The worksheet lane's `WORKSHEET-1` to `-4` do this | No | Not needed |
| `grades-caught-up.patch` | `6882617213ae` | "All caught up" only with no open work (finding 63), 0 bytes. Fourth cut: the app's code is the third's; the browser check it edits now holds both sentences word for word | **HELD.** On main `2e9ff54b9927`; any order. **It edits a check CI runs**, `studentGradesRaise.mjs`, allowed by the lead because the old expectation pins the fault: with main's own copy the patched app is red there and nowhere else (exit 1), with the new copy 0. Third cut: all gates 0, 22,165 pass, 2 skipped. Fourth: ledger, lint and its own tests 0, full gates queued | The third cut, `370ca6153741`: TAKE. The edited check: to be read | **Not yet: one sentence** |
| `live-room-off-the-students-download.patch` | `301818f81c9c` | The teacher's live room code leaves the file every student downloads. Moved word for word. **The student's Home 1,490 bytes fewer**, the teacher's 15 fewer, sign-in 2 fewer | **WAITS FOR THE INTEGRATOR'S GO-AHEAD, BY FILE:** `src/platform/teacher/nextView/homeModel.js`, one import line, which #926 changes too. Not to be offered before. The three rows below stand on it. The move is proved by `docs/handoffs/lanes/review-teacher-first-hour/check-live-room-move.mjs`. Gates running | No | No words, nothing changes on a screen |
| `live-room-not-in-a-lesson.patch` | `570a50e6ed01` | The live room says "Not in a lesson now", not "Not started… No activity recorded" (P50, the smaller step). 0, 0, 30 bytes over the row above | **HELD.** Only together with the next row. Gates running | No | **Not yet** |
| `live-room-label.patch` | `6049b94d1c76` | The small label on the same tile says the same. 0, 0, 2 bytes | **HELD.** One word in `LiveClassMonitor.jsx`, a file of #926: the integrator's to clear | No | **Not yet** |
| `live-room-counts-answers.patch` | `4a231824eb27` | The live room counts a wrong answer with tries left, and flags a student with nothing right (P51). 0, 0, 54 bytes | **HELD.** On top of `live-room-not-in-a-lesson`, with or without the label. Touches `studentSupportSignals.js`, which #926 changes too. It changes one expectation in `livePresence.test.mjs`, listed in its note. Only the note changed since `428cd71c8014`. Gates running | No | **Not yet** |
| `bell-schedule-save-words.patch` | `908cc0bfa406` | Saving bell times that are not in use, or not saved, says so (P58). 0, 0, 80 bytes | **HELD.** On main `2e9ff54b9927`; any order. Third cut: the second, `1954ad20ebc8`, failed `appSplitForbiddenPatterns.test.mjs`, because its new file sat beside the teacher's controls and was asked for there. The file is now in `src/platform/teacher/`; words and code are the same. Gates running | No | **Not yet** |
| `teacher-first-hour-no-bell-times-test.patch` | `0156515950f1` | Tests only (finding 5): shows the fault | Not for merging: it fails until finding 5 is fixed | No | Not needed |
| `assign-to-class-focus.patch` | `75645374940d` | As the focus patch above, for a main without #901 | Do not use once #901 is in: it does not apply | Yes: TAKE | Not yet |
| `open-administration-form-f.patch` | `68965c9adcaf` | Form F before #901 | Record only: replaced | Yes: TAKE | As above |
| `open-administration-for-a-teacher.patch` | `29ddb4d63528` | The first cut, 28 bytes heavier | Record only: replaced | Yes: TAKE | As above |
| `assign-to-class-dead-end-on-1c.patch` | `3b012eda2651` | Assign to class over #901 | Record only: #922 carries the change | No | As above |
| `open-administration-form-f-on-1c.patch` | `85d63b1e2d1b` | Form F over #901, without the class bar's sentence | Record only: replaced | No | As above |

## Finding 51 has three files. Take the BAR one.

| File | How it says it | The stronger check | State |
|---|---|---|---|
| `new-view-no-class-says-why-BAR-with-check.patch` | The class bar of the usual view, 34 bytes | Yes | **USE**, after #901 |
| `new-view-no-class-says-why.patch` | A plain sentence, 79 bytes | No | **Set aside (Q224).** Seen by the audit |
| `new-view-no-class-says-why-PLAIN-with-check.patch` | The same plain sentence, 79 bytes | Yes | **Set aside (Q224).** Not gated |

All three change the same line, so a second one does not apply after the first.

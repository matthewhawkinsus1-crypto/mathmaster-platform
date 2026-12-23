# ROW-520: a paused test does not offer Resume

Polish walk row 520. No server change, no Firestore read added.

**The integrator, 16:58 UTC: the owner said yes (Q322). Open as #960.** `ROWS-517-194-518-519-520-Q322-notes.patch` lands last there and puts that in the ledger.

**For the owner:** a student whose teacher paused their test now reads that it is paused, that the timer is stopped, and when they can go on. Before, they were offered Resume and told that the clock had kept running, which was not true.

| | |
| --- | --- |
| Patch | `ROW-520-paused-test-says-so.patch` |
| sha256 | `b9f1d97ea0c33e89941015a9b94d9bbe4e6c79036f4c092cb0e7fcca5f5cb4a2` |
| Base | `main` `0d0883f23` |
| Resulting tree | `f2c6072de7c5c957d7a64c911a075f99b9ba64ee` |
| Lands on | `main`. Rows 517, 194, 518, 519 and 520 also apply together, in that order, with nothing to change |

## Old and new words

| Where | Old | New |
| --- | --- | --- |
| Tests & Exams, a practice test the teacher paused | Button "Resume", and no explanation | "Your teacher paused this test. Your answers are saved. You can go on when your teacher continues it." Button "Open paused test" |
| Tests & Exams, paused for leaving the window | Button "Resume", and no explanation | "This test is paused. Your answers are saved. Raise your hand — your teacher can let you continue." Button "Open paused test" |
| Start screen, teacher's pause | "Your timer started when you first pressed Start and has kept running: about 23 minutes are left." Button "Resume test" | The same line as in the list, then "Your timer is stopped: about 23 minutes are left. It starts again when your teacher continues the test." Button "Open paused test" |
| A Test paused with its whole assignment, in the list | "In progress" | "Paused by your teacher" |

Pictures: `ROW-520-shots/`.

## Checks

- `tests/platform/secureExamNavigationModel.test.mjs`: one new test; it fails on main's code. 209 related tests pass.
- `tests/browser/secureExamNavigation.mjs`, dashboard journey, on the real server code: 44 pass at laptop and phone width; on main's code 6 fail.
- Ledger exit 0, ledger tests 14 pass, lint 0.
- First load, compressed / written: student Home -27 / 0 bytes, teacher Home -30 / 0, sign-in -7 / 0.
- Full platform suite, on the five rows joined (517, 194, 518, 519, 520; tree `d1aab40969c6` on main `0d0883f23`): 22,293 tests, 22,291 pass, 0 fail, 2 skipped (the two always skipped).

The button still opens the test, because the open test waits on the pause and goes on by itself when the teacher continues it. The list does not refresh by itself. The clock does keep running through a pause for leaving the window, so those words stay.


## Not checked

- The other journeys of `secureExamNavigation.mjs` were not run.
- The card of a course Test in Assignments was not changed or looked at for a pause.
- Dark mode, a screen reader.

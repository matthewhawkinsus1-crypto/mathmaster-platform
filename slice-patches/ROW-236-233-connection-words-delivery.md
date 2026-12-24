# ROW-236 and 233: no code words when the connection drops

> **Cut again, 24 December, on main `df50a21a8`** with #955, #960 and #962 joined (`joins-df50a21a/`). Sha256 `641d3732f7edb9a00c0184f10c010e8b371ea066300613f41988228fd3caa8d0`. Base tree `a043e69c6f3aca0d57fdc47861be05af79612720`, result tree `d3620397c7cd9104c3df8d5b8c265e310ebbbe4b`. Against the cut before, what differs is two ledger records, where main added lines at the same place; every program and test line is the same. Trees and full-suite results named below are the earlier cut's; the full suite on this one is still to run.

Polish walk rows 236 and 233. Owner's yes: Q342, 23 December: it may merge when green. Its first-load bytes: Q348, 24 December. No server change.

**For the owner:** when a student loses the connection, a Test and classwork now say so in plain words, instead of "internal" and "callable-internal".

| | |
| --- | --- |
| Patch | `ROW-236-233-connection-words.patch` |
| sha256 | `641d3732f7edb9a00c0184f10c010e8b371ea066300613f41988228fd3caa8d0` |
| Base | The queue's end with the standards text patch on it, tree `b0d41ace64f600cf9af6af3344454f784cd3b9ca` (it was `cf43249ecd42` before #954 changed two browser checks; the patch file is the same) |
| Resulting tree | `caf037a064145b7ad3d88cc23184b68850c32315` (it was `fd13f58afc3c`) |
| Changed | `SecureExamContainer.jsx`, `secureExamNavigationModel.js`, `assignmentWorkspaceView.jsx`, one step in `student-teacher-journeys.yml` |

## What a student reads

| With no connection | main | with the patch |
| --- | --- | --- |
| Submit a Test | internal | Your test isn't turned in yet. Your saved answers are kept. Check your connection, then submit again. |
| Start a Test | internal | Your test couldn't start. Check your connection, then try again. |
| Classwork, under the question | Device reporting unavailable (callable-internal); locally saved work is unchanged. | MathMaster can't be reached right now. Check your connection. |

Pictures: `ROW-236-233-shots/`.

**The cause:** the Firebase library gives a call that never reached the server the code and the message "internal". The Test's error reader did not count that as a lost connection, so the screen showed the message. It now does, and a bare code word is never shown as a message. Opening a question and saving an answer used the same reader, so they now give their existing connection words.

The classwork line shows only when the server was not reached. It says nothing about saved work, because the save line above it does.

## Checks on this cut

The code is the audited cut's (`767c84e1`); only the ledger records are new, and they name Q342.

- Ledger 0, lint 0. 1,466 related tests pass, 0 fail.
- `secureExamNavigation.mjs`: 659 pass, 0 fail. `connectionLostLine.mjs`: no findings.
- First load, compressed / written: student Home +20 / +45 bytes, teacher Home +30 / +45, sign-in +4 / 0.
- Full platform suite: row 480's counts, whose tree `f340908c7f6e` holds this patch too: 22,716 tests, 22,714 pass, 0 fail, 2 skipped.

## Checks on the cuts before

- `tests/platform/connectionLostWords.test.mjs`: 2 pass; with main's code, 2 fail. It uses the real Firebase library against a dead port on the same machine.
- `tests/browser/secureExamNavigation.mjs`, new offline part, laptop and phone: 10 pass; on main, 4 fail. Back online, Submit turns the test in.
- `tests/browser/teacherWorkflow/connectionLostLine.mjs`, laptop and phone: no findings; on main, 4. The line goes when the server answers.
- 2,172 related tests pass. Ledger exit 0, lint 0.
- First load, compressed / written: student Home +19 / +45 bytes (3,210 left), teacher Home -2 / +45, sign-in -3 / 0. On the earlier base the compressed figures were +59, +61 and +2.
- Audit eleven: take on this cut, on a clean full suite. With the changing file names left out, it measured +30 bytes on each Home and 0 on sign-in. Its one change to the earlier cut (`83ec3b86`): A bare "offline", "network" or "NetworkError" counts as a lost connection again, as on main; a new test line for it is red without the fix.
- Full platform suite on this cut, in a clean copy: 22,487 tests, 22,485 pass, 0 fail, 2 skipped. Full platform suite on the earlier cut, tree `b9547689526a`: 22,219 tests, 22,217 pass, 0 fail, 2 skipped.
- Firestore reads added: none.

## Meets other patches

ROW-232 and `TEST-SCRATCHPAD-KEEPS-DRAWING`: one ledger record each. `BELL-OFFLINE-ANSWER-WORDS` did not apply on this base because of `QuestionEngine.jsx`, which this patch does not touch. ROW-494 and `WARMUP-CLOSED-WORDS` apply.

## Not covered

- For the owner to know: the classwork line now shows only when the connection is lost. Other reporting failures no longer show a line.
- A server that crashes without a proper answer looks the same as no connection, so the student is told to check the connection.
- Dark mode, a screen reader, a real server.

## Full suite, 24 December 08:19 UTC

Clean on row 480's tree `475cbe368ab9`: 22,932 tests, 22,930 pass, 0 fail, 2 skipped. This is the one run for the standards' wording, rows 236/233 and row 480 together, on main `df50a21a8` with #955, #960 and #962 joined. It replaces any line above that says the run is still to come. **When #928, #954 and #988 land, main is another tree: these patches need cutting again and another run.**

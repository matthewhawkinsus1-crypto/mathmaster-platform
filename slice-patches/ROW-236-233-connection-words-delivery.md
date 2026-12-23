# ROW-236 and 233: no code words when the connection drops

Polish walk rows 236 and 233. New words, so it waits for the owner's yes. No server change.

**For the owner:** when a student loses the connection, a Test and classwork now say so in plain words, instead of "internal" and "callable-internal".

| | |
| --- | --- |
| Patch | `ROW-236-233-connection-words.patch` |
| sha256 | `767c84e11f3ffd1d52d9e32d351ba5bd83804b0c976a42b8c7dcbba559aa2c10` |
| Base | `main` `5083a3cd6aac` |
| Resulting tree | `a16410ad7d735c648275c783428237b16ac05bba` |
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

## Checks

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

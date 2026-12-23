# ROW-236 and 233: no code words when the connection drops

Polish walk rows 236 and 233. New words, so it waits for the owner's yes. No server change.

**For the owner:** when a student loses the connection, a Test and classwork now say so in plain words, instead of "internal" and "callable-internal".

| | |
| --- | --- |
| Patch | `ROW-236-233-connection-words.patch` |
| sha256 | `83ec3b8680f48c54eb94aa093bcceea9f7ef626c22db999d9a2329d311192a36` |
| Base | `main` `5e709c6d28ac` |
| Resulting tree | `b9547689526a503005deb430fa58125d1a3b2bda` |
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
- 454 related tests pass. Ledger exit 0, lint 0.
- First load, compressed / written: student Home +59 / +45 bytes (7,060 left), teacher Home +61 / +45, sign-in +2 / 0.
- Full platform suite, tree `b9547689526a`: 22,219 tests, 22,217 pass, 0 fail, 2 skipped.
- Firestore reads added: none.

## Meets other patches

ROW-232 and `TEST-SCRATCHPAD-KEEPS-DRAWING`: one ledger record each. `BELL-OFFLINE-ANSWER-WORDS` did not apply on this base because of `QuestionEngine.jsx`, which this patch does not touch. ROW-494 and `WARMUP-CLOSED-WORDS` apply.

## Not covered

- A server that crashes without a proper answer looks the same as no connection, so the student is told to check the connection.
- Dark mode, a screen reader, a real server.

# The Live Challenge browser checks work again: delivery note

Test scripts only. No app code, no switch, nothing a student or teacher sees.

- Patch `LC-GAME-HARNESS.patch`, one commit on main `6cfea1a5890eb515ea1d28558202664943730452`. Head `fafec75f8ef5`, tree `b823c9b58b87f98a7d3641f68482e8b2b172901e`, sha256 `3958063a8c19f0c9dc35959dd15587d460a18c23c1fa8efff304ef2bac59f312`.
- **Found by** audit eleven: `node tests/browser/liveChallengeGame.mjs` failed 5 of 10 scenes on plain main, while its saved result said "no problems". `liveChallengeRepeatedMatches.mjs` failed 3 of 18 checks. The app was right each time; the scripts were out of date.

| What failed | Why | Now |
|---|---|---|
| Round 1 and Round 2 titles, "Final Standings" | The screen draws them in capitals | The script reads the words as written. A stray `undefined` or `NaN` in styled capitals is caught now too |
| The question before the start | The script wanted it on screen early. The rule (SI08) is the opposite: not in the page until GO | The script checks that it is not there |
| The lost connection | The script counted the error it causes itself | That one message is allowed, in that one step |
| The finish | The script never wrote the student's invite, so the server's part could not save their place | It writes one, as the server does |
| Programs left running | It stopped only the first of each pair | It stops all of them |

## Checks

- On main with the patch: 10 of 10 scenes and 18 of 18 checks. Nothing left running; 0 requests to any other machine in the first script (the second does not print a count).
- **It can fail:** with the question shown early and the final place dropped, both on purpose, the first script fails those two scenes.
- 3,040 of 3,040 tests in the files that mention the browser scripts pass. The full suite was not run: only these two scripts changed. Lint and ledger pass.

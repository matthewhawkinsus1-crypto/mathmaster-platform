# LC-19 step 2, the guessing repair: delivery note

Guessing no longer pays in the rushes and Graph the Line. Behind a new switch, `LIVE_CHALLENGE_FAIR_GUESSING`, that ships **off**. The owner accepted LC-4 and LC-19 on 2026-12-22, through the integrator. That was not a yes to merging it or turning it on.

- **Base:** step 1, `LC-19-STEP-1-CAREFUL-CLOCK.patch` (head `fa02a3984fe3`) on main `32a5b9bb4`. **It needs step 1 first**, because both use one switch file and one line of `functionsCommon.js`.
- **Patch:** `slice-patches/LC-19-STEP-2-FAIR-GUESSING.patch` (`git format-patch --base`, 1 commit).
- **Head commit:** `edd03e49979945cbba04f8c2605444776a98d01a`; **tree:** `7a82416bc7164ed5a562c0a922860bd6dd2c1dc6` (`git am` of both on main gives the same tree).
- **sha256 of the patch:** `7bb023636f39832f7bc07408acfb540983c5e5b3e3a3ec2d1bd998e2120f897f`.

## What a person sees

- **Switch off:** nothing. Every file of the build is main's.
- **Switch on, a student:** two tries to place or draw an answer. The second is worth half. Then the answer shows, marked on the graph and in words, and the next one comes. An answer button ("No Solution", "Can't Be Determined") has one try; a wrong press shows the answer for 3 to 10 seconds. Nothing is ever taken off a score.
- **Switch on, a teacher:** the setups say that rule. Graph the Line offers one try or two. In a Sprint or a Rush, "Name it" is built in boxes, never chosen from four; Classic still offers the choice. No answer button in a systems game is right more than one time in four.
- **Points look bigger.** Records hold whole points, so a right first try is worth 2 for each answer, and 1 on the second try.

## The best guesser against a careful student

| Game and setting | Old rules | New rules |
| --- | --- | --- |
| Graph the Line Rush, only "name it", Challenge | 248% | 1% |
| Systems, Level 5 | 136% | 28% |
| Systems, Level 6 | 105% | 32%, the highest of all |

Made-up students, marked by the real code: more than 60 settings, both scorings. The test fails at half, and shows that the old rules pass half. The full list is in the patch: `docs/plans/switch-ledger/notes/live-challenge-fair-guessing.md`. A better guesser than these may exist.

## Server and marking

- **A room keeps the rule it was made with.** The rule is written into a new room's settings; items, marks and boards follow it. Turning the switch on or off re-scores no stored or running game.
- **Turn it off only when no game is running.** The page then goes back to the old build at once, while a running game keeps the new rule on the server. The server's answer wins and the page corrects itself.
- Functions source changed: `liveChallengeFunctions.js`, `functionsCommon.js`, and nine shared modules, one of them new.
- The report opens as before. An item that ends on a miss is one record where it was two.

## Not built

- **Grades 6 and 7** (two tries everywhere, half the wait): no rush can be made for those classes today.
- Standard questions and the Solver Race keep their marks. Over each bank, a student who presses any choice earns 0 to 29% of a careful one.

## On today's main (3c11bfcef)

Main moved by five merges after this was cut. All the code still applies. One **record file** conflicts, `docs/plans/switch-ledger/functions/functionsCommon.js.json`, because main now has a list there too. Keep both lists in key order, then run `node scripts/switch-ledger.mjs --write-pending --prune`; the check then passes. Tried with both steps: ledger exit 0, and all 1,942 Live Challenge and ledger tests pass. The full suite was not run there.

## What ran, on this commit

- **Full platform suite:** 22,135 tests, 22,133 pass, 0 fail, 2 skipped. **Lint:** exit 0.
- **Off build against main:** all 782 files the same, byte for byte.
- **Off server against main:** 138,189 rush and line items, marks and round results, the same hash; and step 1's 39,114 outputs, the same hash. With the switch on the first hash changes.
- **Switch ledger:** exit 0.
- **Emulator:** every Live Challenge, rush, Graph the Line and dry-run integration test, 270 of 270.
- **Planted faults:** 37, all red. Two of them were green at first; a test was added for each. A 38th was in a line that could never matter; the line is gone.
- **Real browser** (one system at 1280x800, one parabola at 390x844): the answer was marked and said, and a wrong press held for 6 seconds. No page errors. This was a small page of mine, not the whole app.

## Tests edited

One assertion, in `grandPrixTheme.test.mjs`: the text of the gold "+1" on a right line. It holds the new text.

## What did not run

- Graph the Line and the inequality games in a browser, the whole app with the switch on, a deploy, or any production project.
- The rest of the emulator suites.
- No teacher or student has tried it. The waits are estimates.

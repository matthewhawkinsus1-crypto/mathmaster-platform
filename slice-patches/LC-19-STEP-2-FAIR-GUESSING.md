# LC-19 step 2, the guessing repair: delivery note

Guessing no longer pays in the rushes and Graph the Line. Behind a new switch, `LIVE_CHALLENGE_FAIR_GUESSING`, that ships **off**. The owner accepted LC-4 and LC-19 on 2026-12-22, through the integrator. That was not a yes to merging it or turning it on.

- **Base:** step 1, `LC-19-STEP-1-CAREFUL-CLOCK.patch` (second cut, head `97cc47e79f3e`) on main `3c11bfcef`. **It needs step 1 first**, because both use one switch file and one line of `functionsCommon.js`.
- **Patch:** `slice-patches/LC-19-STEP-2-FAIR-GUESSING.patch` (`git format-patch --base`, 1 commit).
- **Head commit:** `494e30aeadad321a316ee644b207378618c62c9d`; **tree:** `7294df6ea23b66c20c2a60cf6c19a7b97ee7998f` (`git am` of both on main gives the same tree).
- **sha256 of the patch:** `81bd858a15a2638d2be9fe8ac959778531a1e35cb6494ebba4ea7cd7ab799f02`. An earlier cut, `7bb02363…`, was on this branch for a few hours. The rules are the same; this one sits on step 1's second cut and adds the test of switched-off screens.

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

## The next merge

**The next merge that touches `functionsCommon.js` or `liveChallengeFunctions.js`** will clash with this patch in that file's ledger record, not in the code. Keep both lists of entries in key order, then run `node scripts/switch-ledger.mjs --write-pending --prune`.

## What ran, on this commit

- **Full platform suite:** 22,145 tests, 22,143 pass, 0 fail, 2 skipped. **Lint:** exit 0.
- **Off build against main:** the same, byte for byte: 782 files and the build's own list.
- **Off server against main's rules:** 138,189 rush and line items, marks and round results, the same hash as step 1 with this switch off; and the 39,114 question outputs, the same hash as main.
- **Switch ledger:** exit 0.
- **Emulator:** every integration test, 706 of 706.
- **Planted faults:** 6 against the new test of switched-off screens, all red.

## What ran on the earlier cut, the same rules

- **Planted faults:** 37, all red. Two of them were green at first; a test was added for each. A 38th was in a line that could never matter; the line is gone.
- **Real browser** (one system at 1280x800, one parabola at 390x844): the answer was marked and said, and a wrong press held for 6 seconds. No page errors. This was a small page of mine, not the whole app.

## Tests edited

One assertion, in `grandPrixTheme.test.mjs`: the text of the gold "+1" on a right line. It holds the new text.

## What did not run

- Graph the Line and the inequality games in a browser, the whole app with the switch on, a deploy, or any production project.
- No teacher or student has tried it. The waits are estimates.

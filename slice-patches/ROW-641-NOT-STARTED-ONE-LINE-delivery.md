# Polish row 641: on a phone, one who has not started is one line

| | |
|---|---|
| Patch | `ROW-641-NOT-STARTED-ONE-LINE.patch`, sha256 `a66e29e124f17017a9eff6216adabb0685f8bb5d7d82e450756adeea2823a30b` |
| Base | `main` bbd2fce5a9fd |
| End tree | `bf2097b9d65497603f2cfdc0acaf78f137276055` (two commits: the change, the switch ledger) |
| Owner's yes | Q504 |
| Switch | None: a visible change, box a |
| Server | Nothing. Website only |
| Audit | Waiting for audit eleven |

**What a teacher sees.** In the live room on a phone (600 pixels wide or less), a student whose only flag is "Not started" is one line: the name and "Not started". A press opens the card as it was, with every button. [Picture, light and dark](pictures/row-641-390-light-and-dark.webp). There are no new words.

**What stays a whole card:** a student at work, a raised hand, an integrity signal, "worked and left", nothing open to the class, the large room tiles, and every wider screen.

| Class of 26, 22 not started, 390 wide | Before | After | With rows 638, 639, 46 and 48 too |
|---|---|---|---|
| New view, Live room | 16.6 screens | 7.6 | 7.1 |
| Classic Home | 16.8 screens | 8.8 | 7.8 |

"Before" was measured on 24 December on a near copy of the release candidate; "after" on this tree. The laptop's page is the same length.

**Checks on this base**

- Switch ledger from main: 0. Lint: no error. Build: passes.
- 843 related platform tests pass, 0 fail. The full suite was not run: none has been asked for by name.
- Every one of the 55 checks in the `polish-screens` job passed here. After that run the rule moved to `livePresence.js`, unchanged; the four checks that press these cards passed again on the final tree.
- New check `notStartedIsOneLineJourneys.mjs`, in `polish-screens`: both views, phone and laptop, the keyboard, a card that stays open while the class moves, a raised hand, the large room tiles.
- Nine faults planted: each turns a check red.
- First load, gzip: sign-in the same, student Home +0.1 KB, teacher Home +0.6 KB, within the budget.

**Three browser checks changed.** `leftTheLesson`, `morningAfter` and `conversationNamesTheStudent` now press the line first at phone size. They ask for the same things of the card as before.

**With other patches**

- Rows 638, 639, 46 and 48 apply with it in either order (ledger and docs files left out of the trial).
- **With row 48, `ROW-641-JOIN-WITH-ROW-48.patch` (`ed5d1815d0109ed3`) goes on top.** It changes two browser checks only: without it, `morningAfter` and the `settling` check fail at phone size. With it, all 120 of the new view's parity checks pass.

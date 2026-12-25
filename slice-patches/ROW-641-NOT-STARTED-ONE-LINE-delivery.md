# Polish row 641: on a phone, one who has not started is one line

| | |
|---|---|
| Patch | `ROW-641-NOT-STARTED-ONE-LINE.patch`, sha256 `585b6dc61e6e05f811cb8d12b575e3d4c51b9dcce244941afc553a3c87dcc702` |
| Base | `main` ec2d0ec5700a |
| End tree | `02dbd91abc9f977c44cf5bc80f8b8b9f7d5357a9` (two commits: the change, the switch ledger) |
| Owner's yes | Q504 |
| Switch | None: a visible change, box a |
| Server | Nothing. Website only |
| Audit | Audit eleven: TAKE with one change on the first cut (`a66e29e124f1`). The change is in. **On this second cut its word is TAKE.** It applies unchanged on `main` `6542e0864` (end tree `2235dce4b5c725c1ed304f4dd5301fd4aadbe615`, ledger 0) |

**What a teacher sees.** In the live room on a phone (600 pixels wide or less), a student whose only flag is "Not started" is one line: the name and "Not started". A press opens the card as it was, with every button. [Picture, light and dark](pictures/row-641-390-light-and-dark.webp). There are no new words.

**What stays a whole card:** a student at work, a raised hand, an integrity signal, "worked and left", nothing open to the class, the large room tiles, and every wider screen.

| Class of 26, 22 not started, 390 wide | Before | After | With rows 638, 639, 46 and 48 too |
|---|---|---|---|
| New view, Live room | 16.6 screens | 7.6 | 7.1 |
| Classic Home | 16.8 screens | 8.8 | 7.8 |

"Before" was measured on 24 December on a near copy of the release candidate; "after" on this tree. The laptop's page is the same length.

**Checks on this base**

- Switch ledger from main: 0. Lint: no error. Build: passes.
- 749 related platform tests pass, 0 fail. The full suite was not run: none has been asked for by name.
- `polish-screens`, 55 checks run four at a time on this tree: 54 passed, one failed. The one is `homeBadgeSaysOnlyWhatIsKnownJourneys.mjs`; run alone it passed 4 of 4. **An earlier push of this note said all 55 passed. That was wrong.**
  - Audit eleven ran it four at a time in one folder: 12 of 12 fail on this patch and 12 of 12 on `main`'s own code.
  - It fails on plain `main` too when the machine is busy, because it waits a fixed 2.5 seconds and then looks for the class.
  - Four at a time, alternating with `main`: this patch failed 6 of 32 and `main` 0 of 32. With the code swapped between the two folders: this patch 1 of 32, `main` 1 of 32. So the extra failures stayed with the folder, not the patch. This patch did not change that check.
- New check `notStartedIsOneLineJourneys.mjs`, in `polish-screens`: both views, phone and laptop, the keyboard, a card that stays open while the class moves, a raised hand, the large room tiles.
- Ten faults planted: each turns a check red.
- **First load, gzip, against this main with file names evened out: sign-in 0, student Home +10 bytes, teacher Home +593 bytes.** Within the budget. Those are this lane's figures; audit eleven measured +11 and +596. No file a student loads holds the rule. The 10 are probably the new file's name in the list every page carries; neither of us has proved it.

**Three browser checks changed.** `leftTheLesson`, `morningAfter` and `conversationNamesTheStudent` now press the line first at phone size. They ask for the same things of the card as before.

**With other patches**

- Rows 638, 639, 46 and 48 apply with it in either order (ledger and docs files left out of the trial).
- **With row 48, `ROW-641-JOIN-WITH-ROW-48.patch` (`ed5d1815d0109ed3`) goes on top.** It changes two browser checks only: without it, `morningAfter` and the `settling` check fail at phone size. With it, all 120 of the new view's parity checks pass.

**What changed since the first cut.** The rule now has its own file, `src/platform/teacher/onlyNotStarted.js`, which no student downloads (it was in `livePresence.js`). The line is 45 pixels tall by its padding: the 44 pixel minimum in the first cut did nothing, because a rule for every phone screen sets its own. The check now asks for 44.

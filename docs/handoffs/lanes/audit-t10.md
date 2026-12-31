# Audit of track 10, batch 1

By the auditor for track 3, asked by the lanes lead. 30 December 2026. **Read:** `claude/lane-safari-firefox-new-views` at `b7c1e2713`, and patch 6 at `3a56d2e96`, `slice-patches/safari-firefox-new-views/`.

| Patch | sha256 | Verdict |
| --- | --- | --- |
| 1 SUBMIT-FIRST-IN-THE-PAGE | `2138f62aee7e` | **TAKE.** Behind `NEW_STUDENT_VIEW`, off |
| 2 SAFARI-KEEPS-THE-DOWNLOAD | `a4bee9b44722` | **TAKE.** No switch |
| 3 SAFARI-DRAG-SELECTS-NO-WORDS | `b55e80fc4139` | **TAKE.** No switch |
| 4 MONITOR-WORDS-IN-SIGHT | `ab5485d9eaa2` | **TAKE, after the owner's yes** |
| 5 CONTACT-BUTTONS-APART, second cut | `023bc712fbe0` | **TAKE, after the owner's yes.** The first cut, `8e6ae5708368`, was not: it left the fault at 640 to 1100 wide |
| 6 IPHONE-ANSWER-BOXES, second cut | `7b7b5f0b786c` | **TAKE, after the owner's yes.** The first cut, `707ae965c83a`, wanted one change in its test |
| 7 GRAB-THE-GRAPH-GRID-STAYS-STILL, second cut | `c7138a3eb966` | **TAKE.** Behind `GRAB_THE_GRAPH`, off |
| 7 after 3, the same patch for a tree that has 3 | `4cdaa39f7396` | **TAKE.** Only the ledger's record differs |
| 8 THE-PIN-CHECK-ASKS-NOBODY-OUTSIDE, a test only | `0dd73239d7f5` | **TAKE** |
| 9 GUIDED-DEMO-ANSWER-IN-SIGHT, on the walk tree, second cut | `1f8e71f78382` | **TAKE.** Behind the guided demo's switch, off. The test asked for is in |
| 10 WAY-OUT-KEY-WHOLE, second cut | `5da67d3a7b27` | **TAKE, after the owner's yes** |
| 11 CTRL-K-ONE-LINE | `70f781714ae1` | **TAKE, after the owner's yes** |

**On the integrator's end `d2941fbe7e47`:** 2 and 3 have files of their own there, `1e74fdf1a135` and `e627f303a927`: **TAKE.** Against the files above only the ledger's records and line numbers differ. All ten (1 to 8, 10, 11) together give tree `1e40dec09b85`, which I rebuilt; ledger 0, lint 0, the patches' own tests and the ledger's 29 of 29.

**With the question-screen lane's keypad cure (`af28d6324600`, judged by another auditor) on that end first:** patch 1 has a file of its own, `a5fa39d3c46d`: **TAKE.** Its lines of source and tests are patch 1's; only the ledger's record is joined. Trees `9e91f66743f4` with the cure and `de39f5620587` with this file, both equal to the lane's. The two changes touch different parts of one file. The ten with the cure: `8cca95973208`, which is `1e40dec09b85` and the cure's three files and nothing else (the lane first wrote a commit's number in its place, and has put it right). On it: near tests 39 of 39, lint 0, ledger 0.

**Records only, for one landing from main:** `RECORDS-ONLY-one-landing-from-main.patch`, `04f9bc035f1f`: **TAKE, for that way only.** Two ledger record files, nothing that runs. Landing the end and these patches as ONE commit from main `23f5bdcca`, the ledger fails without it on all four sets and passes with it, last: nine `3465c798b37d`, ten `ac4ab797dfb0`, nine with the keypad cure `8837fbf31d0a`, ten with it `2b66350d76c8`, all rebuilt by me. After the end has landed by itself it must NOT be used: the ledger fails (I ran it). Ledger and fold tests 19 of 19. Both boxes are right: (a) for the joined line in Contacts, (b) for the panel behind its switch. Main has moved since; it changes neither of the two files, so the records hold as long as the end does not change them. The Contacts record still says "needs" for Q739, but the decisions page records the owner's yes to it on 30 December: worth putting right, not a condition.

**The long runs, by the lane:** whole unit suite on 1 to 7 (tree `d2905c6ec976`) 26,142 pass, 0 fail, 2 skipped, the base's own; `tests/tools` 2,174 of 2,174. The owner's yes to 5, 6, 10 and 11 is in the integrator's record, which the lanes lead has read; I have not. **4 is not answered.**

**READY, from my side: the nine without 4.** 4 joins them when the owner has said yes. Nothing more is owed to me.

- **The long runs on the ten, `1e40dec09b85`, by the lane:** the whole unit suite 26,192 tests, 26,190 pass, 0 fail, 2 skipped; `tests/tools` 2,175 of 2,175; CI's 88 browser jobs in Chromium, 83 pass and 5 red.
- **The five reds are not the patches', by the lane's word.** Four are the forced-colours self-test; the lane's Firefox half ran the four on the bare base and they fail there on the same line. The fifth is `resizeLoopJourneys.mjs`: red on the bare base in two other lanes' runs, and green on the ten with the keypad cure. I ran none of the five.
- **The nine without 4:** tree `eb744f5cef9d`, rebuilt by me; it differs from the ten in patch 4's four files and nothing else, so the long runs hold for it. Ledger 0. With the keypad cure first: `30cda97030c6`, rebuilt by me; near tests 46 of 46.
- **The ten change nothing on the server and no database rule,** so I do not ask for the emulator suites.
- **Nobody has seen 2, 3 or 6 in a real Safari.** 9 is not in this batch: it waits for the demo's tree.

## What was run

- **Trees rebuilt from the files, all equal:** the trial's 84 files on `225bf1b91d64` give `0dfd339e0660`; 1 to 4 each alone; 5 on 2 `c12198f5c595`; the five in order `8b70ba2daaa6`. Every changed line read.
- **1, switch off:** the built site is the base's, all 746 files byte for byte. **First load** with the first cut of all five: 0 / -1 / -1.
- **Breaks by my own hand:** 5 on 1, 5 on 3, 5 on 2, 1 on 4, 6 on the new 5. All red.
- **Lint 0. Ledger 0** in one step from the base. The patches' own tests are green.

**On the sealed rig, "proved" first (Chromium):**

- **1:** the repository's question driver, `--part=frame`, alone on the machine: 170 of 170. (An earlier run timed out while I had overloaded the machine, and counts for nothing.) In the page Submit is last before the patch and first after it. The order a screen reader meets is the same before and after. The question's picture is the same, dot for dot, on a laptop and on a phone. When the window is narrowed and widened, what has focus keeps it and an open tool stays open.
- **4:** at 390 wide the words were cut and are now whole. They stay in sight when the table is slid, and at 600 and wider they stand where they did. At 320, in this machine's own wider font, the last 3 px are still cut.
- **5:** 12 px wherever the button has dropped and 0 wherever it has not, at 16 widths from 320 to 1366, in the usual view and the new one, with text at 100% and at 150%.

## Patch 6: an iPhone's answer boxes

- **The change:** when I took lists and long text boxes out of the rule (`select, textarea`), the test stayed green, because its made-up box answers whatever it is asked. The test must fail then. **Met by the second cut:** that break is red now, and so is each of the three kinds of box taken out by itself. Only the test differs between the two cuts, so what follows holds for both.
- **Trees:** `9816ea3884c5` alone, `cf952325685c` after the five (first cut: `95122c04bde2`, `7b38372e3076`), all equal to the lane's. Every line read. First load 0 / 0 / 0 with all six. Lint 0, ledger 0.
- **Breaks by my own hand:** 10 on the first cut, 9 red; the green one is the change. 5 on the second, all red.
- **On the sealed rig, "proved" first:** its browser check is red on the base (15 px) and green with the patch: under an iPhone's name 16 px, tapped or reached by the keyboard, with what was typed kept; under an iPad's name 15 px, as before.
- **Not known:** whether Safari then leaves the page the size it is. No Safari has seen it. An iPhone set to ask for desktop sites calls itself a Mac, and gets no cure.

## Patch 7: the grid stays still while a handle is held

- **Tree** `02ae64159b2a` alone on the trial list, equal to the lane's. Every line read. Built site, switch off: all 746 files byte for byte the same. Ledger 0 against the trial list, lint 0, the near tests 33 of 33.
- **Breaks by my own hand:** 9, 8 red. The other (the equation no longer centred in its place) only moves the words, not the grid.
- **On the sealed rig, "proved" first, Chromium, this cut's own driver:** `--only=stillGrid` on the base 8 of 33 red; with the patch the whole driver is green, 139 checks.
- **Larger text, by my own script, 7 widths and 4 text sizes (28 cases):** the grid moved in 19 before and in 2 with the patch. The two are 1024 and 320 wide with text at 225% of the usual, where the equation needs a third line. Not a reason to wait.
- **Not run by me:** Firefox (the Firefox half reports this cut's `mouse` 13 of 13 and `stillGrid` 33 of 33 in Firefox 155), or a real Safari.
- **After 3** the second file is used: the code and tests are the same line for line. Trees `f94b2fd6e3b8` on 3 and `d2905c6ec976` with all seven, equal to the lane's; ledger 0 on all seven; near tests 33 of 33 on 3 and 7. No browser was opened on the seven together by me.

## Patch 8: a browser test that asks nobody outside

- **Trees** `e711c8bc2732` on main `23f5bdcca7c9`, and `457cf876d2b6` on the integrator's later end `d2941fbe7e47`, which I rebuilt from its files: both equal to the lane's. One test file is changed, 26 lines added, none taken out. Every line read.
- **On the sealed rig, "proved" first, Chromium, on main:** before, the test tried to reach outside in its Recovery parts and the rig stopped it, 77 checks pass; after, the rig stopped nothing, 78 checks pass; the same slowed six times, 78.
- **Breaks by my own hand:** 3, all red: the made-up answer taken out; one request to another address put in; the app letting a pin that does not match go through (5 findings).
- **Lint** no error; the unit test beside it 28 of 28. No check was loosened.
- **Not needed today:** its answer to the end of a transaction. In my run the app asked only for the read, three times. Harmless, because anything that writes is still a finding.

## Patches 9, 10 and 11

Every line read. Trees, all equal to the lane's: 9 `ae77b91f03c2` on the walk tree `223c3cfe13e9`, which I rebuilt; 10 `890d8297aa45` and 11 `7745e8b4882a`, each alone on the trial list. Ledger 0 and lint 0 on each. All the browser work is on the sealed rig, "proved" first, in Chromium.

- **10, the keypad's "move out" key.** It has no switch: students see it as soon as it lands. I measured the key at 6 widths and 6 settings. **Before, its words were cut wherever text was larger** (120% in 5 of 6 widths, 150% and 200% in all 6) or letters wider (3 of 6). After, never. At the usual text size nothing changes and the key is as tall as before; with larger text it takes two lines and grows with them (three lines in two cases at 200%). The new check in the driver is red on the base and green with the patch. Breaks: 3, 2 red; the other changes nothing to see. First load 0 / -1 / -1.
- **11, Ctrl K in Find, new teacher view.** On Setup at 1280 wide the words broke in two **in Chromium as well**, in our own letters; at 1366 with slightly wider letters. After, never, at 7 widths and 4 letter widths, and nothing leaves its place or scrolls sideways. Breaks: 3, 2 red; the other is a second rule elsewhere in the sheet, which the test does not look for. First load 0 / 0 / 0.
- **9, the guided demo.** The whole driver is green, 178 checks. With the scroll taken out, 2 red. Built site, switch off: 750 files, byte for byte the same. Its unit tests 13 of 13. **What no test holds:** I took out, one by one, "only on a laptop", "not after it was seen", "not after the visitor scrolled", "once", and the room for the ring, and then two of them together: the driver stayed green each time. On a phone, and on a laptop scrolled as far as it goes, I saw nothing wrong with those lines out, so this is a missing test and not a fault.

- **The second cuts.** 9, tree `fc579a5ba87c` (first cut `7c265ef5a5e9`): the choice to scroll is a function of its own with a test for each guard. My 8 breaks: 7 red in the unit test; the eighth, no scroll at all, is the one the browser driver holds. The driver on this cut: 178 checks, all green. Built site the same, 750 files; ledger 0; lint 0. 10, tree `d9bc7ee7a868` (first cut `f4caf632551b`): only its note's words changed.

**Not run by me:** Firefox (the lane's Firefox half has seen all three there), a real Safari, the long suites.

## Seen by others, not by me

- Real Firefox: the lane's Firefox half saw 1's fault before the patch and its test pass after it.
- An earlier reader (`audit-t10.md` on `claude/lane-audit-t01`) pressed the Contacts export for 2: the address stays alive past 5 seconds. It also found the gap in 5's first cut.
- **Nobody has seen 2 or 3 in a real Safari.** Both only add what Safari documents, and other browsers do as before.

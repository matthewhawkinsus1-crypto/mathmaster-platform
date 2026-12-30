# Three switches on: the patch

**Not applied here.** The owner said yes on 30 December 2026 (Q761, first load included). It is handed to the after-release lane as step 2 of 4. The switches act when it is released. The report with the pictures is [REPORT.md](REPORT.md).

- **What it does:** `LIVE_CHALLENGE_CAREFUL_CLOCK`, `LIVE_CHALLENGE_FAIR_GUESSING` and `LIVE_CHALLENGE_PACE` become `true` in `functions/shared/liveChallengeSwitches.mjs`. One rule in the server changes with them, so that a game in progress keeps its clock. Nothing else under `functions/` or `src/` changes but comments. The rest is tests, browser checks, the switch list and the ledger.
- **Goes on:** the launch line `c501c212b` with the [display patch](../projector-names-and-lobby/README.md) applied. The line's newer commits up to `a0f82f1cc` change only its trial list. It does not apply on main.
- **Goes with:** the [words patch](../pace-words/README.md), which goes on top of this one. My advice is to take the two together.
- **Patch:** `LC-THREE-SWITCHES-ON.patch`, 11 commits. sha256 `ff32cb215bb5f4cbc4662e3540d3686000b98f79d78dbf5a0bb2ca55bfbe29db`.
- **Tree:** `079c1ec968700da62c68813b71f51becab23e643`. `git am` gives the same tree, and the switch ledger passes from `c501c212b`.
- **First load:** sign-in the same; student Home 85 bytes more and teacher Home 85 more (zipped, 49 and 46 more than the launch line with the display patch counted in).
- **A game already made** keeps the rules it was made with, its clock included, whichever way the switches go. A server test holds each way. One exception: a No clock game made before the switch has its speed points measured by the question's own time from then on. No stored game or score is rewritten.
- **Going back:** the same three lines set to `false`, and a release of the server and the site.
- **Release the server and the site together.** Only the two together were played.

**Tests.** Files about the old rules import `tests/platform/helpers/liveChallengeSwitchesOff.mjs` first, so the off position stays tested. The three server files about the switches turn them off with `0`, not `false`: a server that is off never says `false`, and only `0` shows that a game in progress keeps its rule. Graph the Line's launch check counts two tries. The browser harness now builds its page with the switches; before, its page was always off.

**To play it again:** apply the patch, copy `play/liveChallengePaceGame.mjs` to `tests/browser/`, and run it with `PLAYWRIGHT_MODULE` set to the guard that blocks other machines and `SHELL_QA_SHOTS` to a folder. `PARTS=setup,full,noclock,race,rush` picks the parts.

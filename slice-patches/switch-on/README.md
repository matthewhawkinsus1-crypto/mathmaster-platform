# Three switches on: the patch

**NOT APPLIED. It waits for the owner's yes, by number.** The report with the pictures is [REPORT.md](REPORT.md).

- **What it does:** `LIVE_CHALLENGE_CAREFUL_CLOCK`, `LIVE_CHALLENGE_FAIR_GUESSING` and `LIVE_CHALLENGE_PACE` become `true` in `functions/shared/liveChallengeSwitches.mjs`. Nothing else under `functions/` or `src/` changes but two comments. The rest is tests, browser checks, the switch list and the ledger.
- **Base:** the launch line, `4be36a3b6`. It does not apply on main `7ee7fe4b1`.
- **Patch:** `LC-THREE-SWITCHES-ON.patch`, 7 commits. sha256 `d42c33d657d571d5ec54338adc43ad43894606dc0c6a606e58f89926906090a3`.
- **Tree:** `950ad863bd2868c29c046283fe1ea63ce13b2999`. `git am` on the base gives the same tree, and the switch ledger passes from the base.
- **First load:** sign-in the same; student Home 85 bytes more (42 zipped); teacher Home 85 more (48 zipped). That needs the owner's yes too.
- **A game already made** keeps the rules it was made with. No stored game or score is rewritten.
- **Going back:** the same three lines set to `false`, and a release of the server and the site.
- **Release the server and the site together.** Only the two together were played.

**Tests.** Files about the old rules import `tests/platform/helpers/liveChallengeSwitchesOff.mjs` first, so the off position stays tested. The three server files about the switches turn them off with `0`, not `false`: a server that is off never says `false`, and only `0` shows that a game in progress keeps its rule. Graph the Line's launch check counts two tries. The browser harness now builds its page with the switches; before, its page was always off.

**To play it again:** apply the patch, copy `play/liveChallengePaceGame.mjs` to `tests/browser/`, and run it with `PLAYWRIGHT_MODULE` set to the guard that blocks other machines and `SHELL_QA_SHOTS` to a folder. `PARTS=setup,full,noclock,race,rush` picks the parts.

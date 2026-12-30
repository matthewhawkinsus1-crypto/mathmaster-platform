# Track 9, piece 1: a teacher's Full screen and Desktop view on a phone, switched off

Base: `225bf1b91d64fed41e08fc6e86eca7129005c342` (tree `73912a073639`) on `claude/lane-after-release-set`. `git apply --index` in order; they land together.

| File | sha256 | Tree after it |
| --- | --- | --- |
| `01-PHONE-VIEW-CHOICES.patch` | `21b4dcd55e84a69ffbb2c24c2592135e40cf232e1999b9011db92f09836ccaac` | `f04757106f17cd8a453416461867158ee43ee004` |
| `02-VITE-SWITCH-LINE.patch`: `vite.config.js`, one import, one comment, one define | `3703f7724d4e5eab7d26f2741b7cf479d7a30118746a5c738617c8a12b38be43` | `8b152ab2f36a2b9b3075a4e78697b39a101d61c6` |

**Withdrawn, four cuts:** `30e74b0a6bb9` with `6845a9ee3d14` (end `a1908e55cea6`): the switch's row was missing on the page of switches. `91c0128f9578` with `17a254e19e42` (end `06684b7f2be9`): the words of "Phone view" did not grow with a person's larger text. `2e3c911eea30` with `c39edd42ca90` (end `ca2b27cbcc5b`): the auditor found three faults, cured here, each with a check of its own:
1. "Phone view" lay over the last lines of a long page. The page now ends with room for it.
2. On a laptop, leaving the new view also ended a full screen begun by other means. Now only on a phone.
3. After a choice the keyboard was back at the top of the page. It now goes on from the account menu's button.

`5415ad7f1c80` with `821467c66b5b` (end `b80007868400`): the auditor found those three cures good, and that a laptop fetched the choices' file too, for nothing. Now the top bar asks whether this is a phone before it fetches (`phoneGlass.js`).

**For the integrator to place, not part of the audited piece:** `WORKFLOW-01-PHONE-VIEW-WALK.patch`, `a062630321774052be7b31beed505fbf2e85f298a4936f98578a705ab90f69f2`, tree `f2b78c1975a0990cee65099ee65b5ede5a4d3f98`: the walk as a step of the job `teacher-new-view`, and its row in `pass3BrowserDriversInCi.test.mjs`. The tests that read the workflows: 407 of 407. The job with the step, once, sealed rig: 4 of 4 commands pass, no alarm; the walk adds 79 seconds, the whole job took 10 and a half minutes of its 40.

**On the newer tip `afc3f8d44` all three apply unchanged:** `1443cf1f79cf`, `151c926ffbfc`, `7d0ac59fb711`. Not run there.

**The switch:** `PHONE_VIEW_CHOICES`, `src/platform/teacher/phoneView/phoneViewSwitch.js`, off. **OWNER-GATED:** FS1, FS2, DV1 to DV5 and BOTH on `docs/handoffs/lanes/track-9-full-screen.md`. Built on the recommendations.

**What it does when on:** in the new teacher view, on a phone, two rows in the account menu, "Full screen" and "Desktop view", each only by a press and remembered on that phone. Desktop view gives the page's own viewport line a small laptop's width. "Phone view" stands at the foot of what is seen, a finger's size at any zoom. An iPhone is told to use the Home Screen.

**How the auditor's five points are met**
- **One owner of full screen:** `studentFullScreen.js` is used, not changed and not copied. A teacher's choice is saved under a key of its own.
- **A secure Test:** nothing of it is touched. The choice lives inside the teacher's own top bar; when that goes, the page gets its own line back.
- **`index.html`:** not changed. With the switch off all 830 built files are the base's, byte for byte.
- **Typed work:** held both ways by the browser check, in Find's box.
- **A way back at 0.3 of the size:** 48 pixels high on the glass, whole or pinched and moved about, pressed with a finger.

**First load,** `measure.mjs`, sign-in / student Home / teacher Home: base 138,273 / 663,035 / 789,202; off the same; **on the same.**

**What comes after the first load, only when the switch is on,** gzip bytes of the built files, for a teacher in the new view: the top bar's own file is 378 larger, on every device (1,365 to 1,743). **A phone also fetches one file more, 2,307.** A tablet and a laptop do not: the walk watches their requests. The lanes lead ruled at 17:41 UTC, 30 December: accepted, stated to the owner as these two figures, not an addition to the first load.

**Run on `8b152ab2f36a`, this cut**
- `tests/browser/teacherWorkflow/phoneViewChoices.mjs`, sealed rig, proved: 51 of 51, at 390, 360 and 844 by 390, with text at 200%, at the end of a long Gradebook, an iPhone by its name, another phone, a tablet, a laptop. With the question "is this a phone?" taken out, five checks go red, and the unit test.
- `phoneViewChoices.test.mjs`: 7 of 7. Switch ledger from the base: 0 after each file. Both builds, off and on, as above.
- **The whole unit suite, once: platform 25,572 run, 25,570 pass, 0 fail, 2 skipped (they need an emulator); tools 2,165 of 2,165.**
- **The auditor, 19:19 UTC, 30 December: TAKE, nothing owed, switched off.** With track 8's 01 to 04 on top: platform 25,577, 0 fail, 2 skipped; tools 2,165 of 2,165; CI's plain checks all 0; `teacher-new-view` 3 of 3; the walk 51 of 51.

**Run on the withdrawn cuts, and why it still holds**
- Breaks made on purpose: nine in the unit test, five in the browser check, and the auditor's three cures each taken out, all red.
- The whole platform suite on `a1908e55cea6`: 25,571 run, 25,567 pass, 2 skipped (they need an emulator), and the 2 fails cured here. `tests/tools`: 2,165 of 2,165.
- The job `teacher-new-view` on `06684b7f2be9`: 3 of 3 commands. With the switch off no built file has changed since.

**Not run:** WebKit, Firefox and any real phone: neither engine is in this container. Nor the emulator suites, nor CI's other browser jobs: with the switch off the built site is the base's. The auditor laid track 8's layout on the cut before this one: desktop view turned it off and back, with the chosen lesson kept. When both land, the page of switches meets on one line: both rows stay.

**Files shared with track 8:** `src/components/teacher/next/TeacherTopBar.jsx` (that lane gave it to me for these rows) and `vite.config.js` (one import and one define each).

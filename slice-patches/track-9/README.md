# Track 9, piece 1: a teacher's Full screen and Desktop view on a phone, switched off

Base: `225bf1b91d64fed41e08fc6e86eca7129005c342` (tree `73912a073639`) on `claude/lane-after-release-set`. `git apply --index` in order; they land together.

| File | sha256 | Tree after it |
| --- | --- | --- |
| `01-PHONE-VIEW-CHOICES.patch` | `5415ad7f1c80b60eeda35879b3832da2932a898b239b50b425b712ab77c7d59d` | `714885410345ad78b7412844e6d86b5a5c02d534` |
| `02-VITE-SWITCH-LINE.patch`: `vite.config.js`, one import, one comment, one define | `821467c66b5bfffbee879dd80583470090aa556d8b8bd7702c69c954a5cb8434` | `b80007868400dbdeefc9954e86bbc2f09b9a006e` |

**Withdrawn, three cuts:** `30e74b0a6bb9` with `6845a9ee3d14` (end `a1908e55cea6`): the switch's row was missing on the page of switches. `91c0128f9578` with `17a254e19e42` (end `06684b7f2be9`): the words of "Phone view" did not grow with a person's larger text. `2e3c911eea30` with `c39edd42ca90` (end `ca2b27cbcc5b`): the auditor found three faults, cured here, each with a check of its own:
1. "Phone view" lay over the last lines of a long page. The page now ends with room for it.
2. On a laptop, leaving the new view also ended a full screen begun by other means. Now only on a phone.
3. After a choice the keyboard was back at the top of the page. It now goes on from the account menu's button.

**The switch:** `PHONE_VIEW_CHOICES`, `src/platform/teacher/phoneView/phoneViewSwitch.js`, off. **OWNER-GATED:** FS1, FS2, DV1 to DV5 and BOTH on `docs/handoffs/lanes/track-9-full-screen.md`. Built on the recommendations.

**What it does when on:** in the new teacher view, on a phone, two rows in the account menu, "Full screen" and "Desktop view", each only by a press and remembered on that phone. Desktop view gives the page's own viewport line a small laptop's width. "Phone view" stands at the foot of what is seen, a finger's size at any zoom. An iPhone is told to use the Home Screen.

**How the auditor's five points are met**
- **One owner of full screen:** `studentFullScreen.js` is used, not changed and not copied. A teacher's choice is saved under a key of its own.
- **A secure Test:** nothing of it is touched. The choice lives inside the teacher's own top bar; when that goes, the page gets its own line back.
- **`index.html`:** not changed. With the switch off all 830 built files are the base's, byte for byte.
- **Typed work:** held both ways by the browser check, in Find's box.
- **A way back at 0.3 of the size:** 48 pixels high on the glass, whole or pinched and moved about, pressed with a finger.

**First load,** `measure.mjs`, sign-in / student Home / teacher Home: base 138,273 / 663,035 / 789,202; off the same; **on the same.** When on, a teacher's top bar fetches one more file, 2,393 bytes gzipped by the built files, on every device, after the bar is drawn; everything else it needs is already there. Not counted in a browser yet.

**Run on `b80007868400`, this cut**
- `tests/browser/teacherWorkflow/phoneViewChoices.mjs`, sealed rig, proved: 47 of 47, at 390, 360 and 844 by 390, with text at 200%, at the end of a long Gradebook, an iPhone by its name, another phone, a tablet, a laptop. The three new checks were red before their cures, and red again when each cure was taken out.
- `phoneViewChoices.test.mjs`: 7 of 7. Switch ledger from the base: 0 after each file. Both builds, off and on, as above. Lint: nothing.
- The whole unit suite, platform and tools: running.

**Run on the withdrawn cuts, and why it still holds**
- Breaks made on purpose: nine in the unit test, five in the browser check, each red.
- The whole platform suite on `a1908e55cea6`: 25,571 run, 25,567 pass, 2 skipped (they need an emulator), and the 2 fails cured here. `tests/tools`: 2,165 of 2,165.
- The job `teacher-new-view` on `06684b7f2be9`: 3 of 3 commands. With the switch off no built file has changed since.

**Not run:** WebKit, Firefox and any real phone: neither engine is in this container. The check is not in CI yet; its step will come as a WORKFLOW file. The auditor laid track 8's layout on the cut before this one: desktop view turned it off and back, with the chosen lesson kept. When both land, the page of switches meets on one line: both rows stay.

**Files shared with track 8:** `src/components/teacher/next/TeacherTopBar.jsx` (that lane gave it to me for these rows) and `vite.config.js` (one import and one define each).

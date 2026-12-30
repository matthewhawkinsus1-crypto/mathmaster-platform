# Track 9, piece 1: a teacher's Full screen and Desktop view on a phone, switched off

Base: `225bf1b91d64fed41e08fc6e86eca7129005c342` (tree `73912a073639`) on `claude/lane-after-release-set`. `git apply --index` in order; they land together.

| File | sha256 | Tree after it |
| --- | --- | --- |
| `01-PHONE-VIEW-CHOICES.patch` | `30e74b0a6bb95d07b6fe40fe052bf0800682ffcff606c656cdb4b899a12425ae` | `b28feaccff3e529a2943cff048e54c029b648290` |
| `02-VITE-SWITCH-LINE.patch`: `vite.config.js`, one import, one comment, one define | `6845a9ee3d1448aeeea7662ae8c3034e3b51ef3ddf1c3da0db8b387a19d28727` | `a1908e55cea6e6cbd764c638b5711013c71fe29b` |

**The switch:** `PHONE_VIEW_CHOICES`, `src/platform/teacher/phoneView/phoneViewSwitch.js`, off. **OWNER-GATED:** FS1, FS2, DV1 to DV5 and BOTH on `docs/handoffs/lanes/track-9-full-screen.md`. Built on the recommendations.

**What it does when on:** in the new teacher view, on a phone, two rows in the account menu, "Full screen" and "Desktop view", each only by a press and remembered on that phone. Desktop view gives the page's own viewport line a small laptop's width. "Phone view" stands at the foot of what is seen, a finger's size at any zoom. An iPhone is told to use the Home Screen.

**How the auditor's five points are met**
- **One owner of full screen:** `studentFullScreen.js` is used, not changed and not copied. A teacher's choice is saved under a key of its own.
- **A secure Test:** nothing of it is touched. The choice lives inside the teacher's own top bar; when that goes, the page gets its own line back.
- **`index.html`:** not changed. With the switch off all 830 built files are the base's, byte for byte.
- **Typed work:** held both ways by the browser check, in Find's box.
- **A way back at 0.3 of the size:** 48 pixels high on the glass, whole or pinched and moved about, pressed with a finger.

**First load,** `measure.mjs`, sign-in / student Home / teacher Home: base 138,273 / 663,035 / 789,202; off the same; **on the same.** When on, a teacher's menu fetches one more file of about 5 kB, before compression, after the screen is drawn; that fetch is not counted in a browser yet.

**Run on `a1908e55cea6`**
- `tests/platform/phoneViewChoices.test.mjs`, 6 of 6; nine breaks, each red.
- `tests/browser/teacherWorkflow/phoneViewChoices.mjs`, sealed rig, proved: 37 of 37, at 390, 360 and 844 by 390, an iPhone by its name, another phone, a tablet, a laptop. Five breaks, each red. The breaks were made on an earlier cut whose only difference is where the rows are written in the top bar.
- Switch ledger from the base: 0 after each file.
- Whole unit suite, tools, lint, and the job `teacher-new-view`: running.

**Not run:** WebKit, Firefox and any real phone: neither engine is in this container. The check is not in CI yet; its step will come as a WORKFLOW file. Not tried together with track 8's layout.

**Files shared with track 8:** `src/components/teacher/next/TeacherTopBar.jsx` (that lane gave it to me for these rows) and `vite.config.js` (one import and one define each).

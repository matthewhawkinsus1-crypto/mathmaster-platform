# Track 9, piece 1: a teacher's Full screen and Desktop view on a phone, switched off

Base: `225bf1b91d64fed41e08fc6e86eca7129005c342` (tree `73912a073639`) on `claude/lane-after-release-set`. `git apply --index` in order; they land together.

| File | sha256 | Tree after it |
| --- | --- | --- |
| `01-PHONE-VIEW-CHOICES.patch` | `91c0128f95782b2bd1058ed19daff0a244a2e73556e0e87bc7077c5166fb12f0` | `292cc54b6f682ad37cea43f6c28004ba1bdcf3ee` |
| `02-VITE-SWITCH-LINE.patch`: `vite.config.js`, one import, one comment, one define | `17a254e19e42b1b72e064a865fb358cac0d2daf60e7a9a469792dad623fc9412` | `06684b7f2be9efd92489f4b08d889c95be6fa91e` |

**Withdrawn, 16:36 UTC: `30e74b0a6bb9` and `6845a9ee3d14`** (end `a1908e55cea6`). They lacked the switch's row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`, and `switchLedger.test.mjs` was red for it. The new cut adds that one line and nothing else. Both files also apply on the newer tip `3c48a26ae`: tree `c8b5d1d44329`.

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
- On `06684b7f2be9`: `switchLedger.test.mjs` and every other test that reads the page of switches, with the unit test, 20 of 20. Switch ledger from the base: 0.
- Whole unit suite (on `a1908e55cea6`, where the missing row is its one red so far), tools, lint, and the job `teacher-new-view` (on `06684b7f2be9`): running.

**Not run:** WebKit, Firefox and any real phone: neither engine is in this container. The check is not in CI yet; its step will come as a WORKFLOW file. Not tried together with track 8's layout.

**Files shared with track 8:** `src/components/teacher/next/TeacherTopBar.jsx` (that lane gave it to me for these rows) and `vite.config.js` (one import and one define each).

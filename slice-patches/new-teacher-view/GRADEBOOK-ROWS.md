# Gradebook rows on a tablet and a small laptop (polish row N22), OWNER-GATED

One commit, to land after the fourth set. No word changes; no server function, rule, index or workflow.

| Take | sha256 | Tree on the fourth set `a03ea60b50c3` |
| --- | --- | --- |
| `GRADEBOOK-ROWS-ON-A-TABLET.patch`, by itself | `60bebfa67a39893787582283a3d328673161aed8c37c06103761a15d9ac9c5bb` | `ec47d62e47959e4a5d52c27df3a84e0c41b96740` |
| `after-the-top-bar/GRADEBOOK-ROWS-ON-A-TABLET.patch`, if the top bar patch is in; one ledger file joined, no other line differs | `ee83c1b135e0ab5080ac74ced590e4bce53e784c79502a96424a953c5a23c50f` | `c384b01df518fad00aa8b60fe4853621d589044f` with the top bar under it |

On the settings guard and this lane's four other patches: `460e8e5466ad9333aa89550c87a52375219ebd4d`. Ledger 0 on each.

**The question for the owner:** in the new teacher view's gradebook, on a tablet or a small laptop (761 to 1240 wide), may each student take two lines, the name and then the band with the ID, where today they take three? Sixteen students then fit on an upright iPad, not eleven. Recommended: yes. `pictures/gradebook-820-before.png` and `-after.png`.

**Why it happened:** the view's stylesheet tidied that cell as a `td`. It became a `th`, the heading of its row for a screen reader, and three rules matched nothing.

**Second cut, before anyone read the first** (`563e45fdbe97`, dead): with text at 150% on a screen 1180 wide the first cut made the table slide 105 pixels where today it does not slide. Now the shorter row comes only where the table has the room for it in its own text's size.

**Limits:** with usual text the shorter row comes at every width from 761 to 1240. With text a tenth larger it comes at 1024, 1180 and 1240, not at 768, 820 or 1100; with text half as large again, nowhere: those rows stay as today. The table slides no further than today at any size tried, but two: 1024 wide with text a quarter larger, 40 pixels for 22, and 900 wide with text a tenth larger, 75 for 72. A long name takes two lines.

## What ran

`gradeRows`, new, in `newTeacherViewParityJourneys.mjs` (CI job `teacher-new-view`): passes; red with the set's stylesheet, without the name's own line, without the nearer columns, and without the rule about room. Eight widths by five text sizes were measured on the set and on the patch.

| What | Result, on `ec47d62e4795` |
| --- | --- |
| Near platform tests | 2,783 of 2,783 in 276 files; theme colours audit passed |
| First load | +0, +0, +0 bytes |
| Browser jobs, rig `308fa23a5`, base the fourth set | 5 asked, 5 ran, 5 passed: `teacher-new-view`, the teacher's larger-text jobs 1 to 3, `browser-accessibility-new-teacher-view` |
| On the first cut only (`70cf3c5e87aa`) | `polish-screens`, `polish-screens-2` and the teacher accessibility sweep 1 to 3, all passed; not run again |
| Not run | CI's other jobs; emulator suites; Safari and Firefox, a real iPad |

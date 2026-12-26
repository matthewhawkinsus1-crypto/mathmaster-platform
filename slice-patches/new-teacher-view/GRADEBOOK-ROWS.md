# Gradebook rows on a tablet and a small laptop (polish row N22), OWNER-GATED

One commit, to land after the fourth set. No word changes; no server function, rule, index or workflow.

| Take | sha256 | Tree on the fourth set `a03ea60b50c3` |
| --- | --- | --- |
| `GRADEBOOK-ROWS-ON-A-TABLET.patch`, by itself | `a57dfba458f7d06a15903f0eb62cb434ba9ccf59fd47b2057b7f6048ac5fef9f` | `4a7873291d9d4f3c8b74b97ca15401b817f074c9` |
| `after-the-top-bar/GRADEBOOK-ROWS-ON-A-TABLET.patch`, if the top bar patch is in; one ledger file joined, no other line differs | `939fe910fab48ad0abe7cf7ae1f65b098313e07ce09f2872d0f7904ee51801eb` | `4f373e3d1e220c61fb65aaf72d55e3162e8e93b7` with the top bar under it |

On the settings guard and this lane's four other patches: `873622a6105a5b9927d449b8d5475f842d66c333`. Ledger 0 on each.

**The question for the owner:** in the new teacher view's gradebook, on a tablet or a small laptop (761 to 1200 wide), may each student take two lines, the name and then the band with the ID, where today most take three? Sixteen students then fit on an upright iPad, not eleven. Recommended: yes. `pictures/gradebook-820-before.png` and `-after.png`.

**Why it happened:** the view's stylesheet tidied that cell as a `td`. It became a `th`, the heading of its row for a screen reader, and three rules matched nothing.

**Second cut, before anyone read the first** (`563e45fdbe97`, dead): with text at 150% on a screen 1180 wide the first cut made the table slide 105 pixels where today it does not slide. Now the shorter row comes only where the table has the room for it in its own text's size.

**Third cut, audit one's point:** the second (`60bebfa67a39`, which it took on the owner's yes, 17:42 UTC, 26 December) ended at 1240, and between 1200 and 1240 the list grew a little, because most names there already share a line with their band. The rule now ends at 1200, one number; from there down the list is shorter at every width tried. On this cut: `gradeRows` passes, 43 of 43 of the nearest tests, ledger 0. Nothing else was run again.

**Limits:** with usual text the shorter row comes at every width from 761 to 1200. With text a tenth larger it comes at 1024, 1180 and 1200, not at 768, 820 or 1100; with text half as large again, nowhere: those rows stay as today. The table slides no further than today at any size tried, but two: 1024 wide with text a quarter larger, 40 pixels for 22, and 900 wide with text a tenth larger, 75 for 72. A long name takes two lines.

## What ran

`gradeRows`, new, in `newTeacherViewParityJourneys.mjs` (CI job `teacher-new-view`): passes; red with the set's stylesheet, without the name's own line, without the nearer columns, and without the rule about room. Eight widths by five text sizes were measured on the set and on the patch.

| What | Result, on the second cut (`ec47d62e4795`) unless said |
| --- | --- |
| Near platform tests | 2,783 of 2,783 in 276 files; theme colours audit passed |
| First load | +0, +0, +0 bytes |
| Browser jobs, rig `308fa23a5`, base the fourth set | 5 asked, 5 ran, 5 passed: `teacher-new-view`, the teacher's larger-text jobs 1 to 3, `browser-accessibility-new-teacher-view` |
| On the first cut only (`70cf3c5e87aa`) | `polish-screens`, `polish-screens-2` and the teacher accessibility sweep 1 to 3, all passed; not run again |
| Not run | CI's other jobs; emulator suites; Safari and Firefox, a real iPad |

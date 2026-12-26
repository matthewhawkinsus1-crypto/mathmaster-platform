# Gradebook rows on a tablet and a small laptop (polish row N22), OWNER-GATED

One commit, to land after the fourth set. No word changes; no server function, rule, index or workflow.

| Take | sha256 | Tree on the fourth set `a03ea60b50c3` |
| --- | --- | --- |
| `GRADEBOOK-ROWS-ON-A-TABLET.patch`, by itself | `04cf5b94b440c42c498df5630941864549399d6150d253669e212c1d79ea1eba` | `06fd296d1b1759c072a08f98c8588bf595a0c768` |
| `after-the-top-bar/GRADEBOOK-ROWS-ON-A-TABLET.patch`, if the top bar patch is in; one ledger file joined, no other line differs | `e1e1e3bc7d155952d389a907d4b3036b051bcd4c1792df7a09ab7d5da3533c1d` | `081f3e735c65be75e5d9a9186e9960f11fae9482` with the top bar under it |

On the settings guard and this lane's four other patches: `0baa6ac00e5751915589f6a34b8b2fa310ee6d87`. Ledger 0 on each.

**The question for the owner:** in the new teacher view's gradebook, on a tablet or a small laptop (761 to 1200 wide), may each student take two lines, the name and then the band with the ID, where today most take three? Sixteen students then fit on an upright iPad, not eleven. Recommended: yes. `pictures/gradebook-820-before.png` and `-after.png`.

**Why it happened:** the view's stylesheet tidied that cell as a `td`. It became a `th`, the heading of its row for a screen reader, and three rules matched nothing.

**This is the fourth cut.** The first (`563e45fdbe97`) made the table slide further with larger text. The second (`60bebfa67a39`) mended most of that; audit one took it on the owner's yes and named two leftovers. The third (`a57dfba458f7`, also taken) ends the rule at 1200 wide, because above that most names already share a line with their band and the list grew a little. This one ends the last of the further slides, as the lanes lead asked: at 1024 wide and less the shorter row comes only at the usual text size.

**Measured, today against this cut:** 1240, 1200, 1180, 1100, 1024, 960, 900, 820 and 768 wide, each with text at 100, 110, 125, 150 and 200%, in the made-up class of 30. In none of the 45 is the list taller or the slide longer.

**Limits:** with larger text the rows mostly stay as they are today. At 900, 820 and 768 wide the table still slides, no further than today. With text made smaller, at 90%, the list is longer at 1180 and 1200 wide (1,493 to 1,630 pixels, audit one's measure). A long name takes two lines.

**Audit one: TAKE on the owner's yes, both files** (18:32 UTC, 26 December): twelve widths by seven text sizes, no further slide anywhere, nowhere taller at usual or larger text.

## What ran

| What | Result, on `06fd296d1b17` |
| --- | --- |
| `gradeRows`, new, in `newTeacherViewParityJourneys.mjs` | passes. On earlier cuts it was seen red with the set's stylesheet, without the name's own line, without the nearer columns and without the rule about room |
| Near platform tests | 2,783 of 2,783 in 276 files; theme colours audit passed; ledger 0 |
| First load | +0, +0, +0 bytes; the built stylesheet keeps the rule |
| Browser jobs, rig `308fa23a5`, base the fourth set | 4 asked, 4 ran, 4 passed: `teacher-new-view`, the teacher's larger-text jobs 1 to 3 |
| On earlier cuts only | `browser-accessibility-new-teacher-view` (second); `polish-screens` 1 and 2 and the teacher accessibility sweep 1 to 3 (first): all passed |
| Not run | CI's other jobs; emulator suites; Safari and Firefox, a real iPad |

# Gradebook rows on a tablet and a small laptop (polish row N22), OWNER-GATED

One commit, to land after the fourth set. No word changes; no server function, rule, index or workflow.

| Take | sha256 | Tree on the fourth set `a03ea60b50c3` |
| --- | --- | --- |
| `GRADEBOOK-ROWS-ON-A-TABLET.patch`, by itself | `563e45fdbe978ae0f8d11394fdbfbd73c00825e1171f59497a29135f6641a568` | `70cf3c5e87aad7afe1739cb60ef4cca8c1c49499` |
| `after-the-top-bar/GRADEBOOK-ROWS-ON-A-TABLET.patch`, if the top bar patch is in; one ledger file joined, no other line differs | `bbe6baaf76307628b7bc6328a62987440d82685715cfcfe3150a186eff2aa234` | `b5df9db28ba811f97496b0af2a79a88ef78563ef` with the top bar under it |

On the settings guard and this lane's four other patches: `1601713477eb1e5b566003413dd18005932689ba`. Ledger 0 on each.

**The question for the owner:** in the new teacher view's gradebook, on a tablet or a small laptop (761 to 1240 wide), may each student take two lines, the name and then the band with the ID, where today they take three? Sixteen students then fit on an upright iPad, not eleven. Recommended: yes. `pictures/gradebook-820-before.png` and `-after.png`.

**Why it happened:** the view's stylesheet tidied that cell as a `td`. It became a `th`, the heading of its row for a screen reader, and three rules matched nothing.

**Limits:** at 820 and 768 wide the table still slides sideways, exactly as far as before. A long name takes two lines.

## What ran

`gradeRows`, new, in `newTeacherViewParityJourneys.mjs` (CI job `teacher-new-view`): passes; red with the set's stylesheet, red without the name's own line, red without the nearer columns. Near tests, first load and ten browser jobs are running; they come here.

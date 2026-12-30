# Pilots, fourth patch: which days a student opened MathMaster

**The owner said yes to Q784 and Q786 on 30 December 2026. The merge, the release and turning it on each still wait for the owner's yes by number.** One patch, on main `23f5bdcca7c9688419a0d0801bdf166149317472` (tree `c367b14effcb`). It needs none of the other pilot patches.

| Patch | Tree after it | sha256 |
|---|---|---|
| `0001-Which-days-a-student-opened-MathMaster-behind-its-ow.patch` | `171bc2df6f8c9629c96e9cf53aadb4b537f40465` | `74ae94b94faf735e8eaa29e8a62c508431416bfd7b47b640d126086d141ecb14` |

**What a student or teacher sees:** nothing. No screen shows it.

**What it keeps, once its switch is on:** one record for a student on a school day: account ID, class, the day, the website's version, the district. No time of day, count, device or place. Its page, with the privacy cost: `docs/plans/2026-12-30-which-days-a-student-opened-mathmaster.md`, inside the patch.

**The switch:** `studentUseDays` in `platformFlags/studentDataCapture`, a live setting, off. It is separate from the two that keep every answer.

**Two things for the owner:** how long the days are kept (recommended: each school year's are deleted on 31 July after it ends), and who tells families, before it goes on.

**First load:** sign-in −1 byte, student Home +11, teacher Home +12 (compressed).

**Release:** functions and website, in either order. No rule, index, new function or schedule.

**Placing it beside the others:** it goes on cleanly after the first patch. After it, the second patch meets it in one place, the counts in `docs/commercial/data-map.md`. That page is written by a script: run `node scripts/generate-district-data-map.mjs` and take what it writes.

**Back out:** turn the switch off.

## Checks

- Against the real function and the database emulator: 7 of 7. Off, nothing is written; on, one record a day with the first opening's version; four tabs at once make one record; a student being deleted is not written back; a failing database costs the student nothing.
- Growth rewards, which share the call: every emulator test passes.
- The platform tests round it pass. Lint: no errors. The data map is up to date. The switch ledger: every hunk has a box.
- Student deletion, database rules, callable isolation and the full platform suite: running; added here when done.

No test was skipped or loosened.

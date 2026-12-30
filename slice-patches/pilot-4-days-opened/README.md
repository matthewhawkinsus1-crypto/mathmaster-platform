# Pilots, fourth patch: which days a student opened MathMaster

**The owner said yes to Q784 and Q786 on 30 December 2026. The merge, the release and turning it on each still wait for the owner's yes by number.** One patch, on main `23f5bdcca7c9688419a0d0801bdf166149317472` (tree `c367b14effcb`). It needs none of the other pilot patches.

| Patch | Tree after it | sha256 |
|---|---|---|
| `0001-Which-days-a-student-opened-MathMaster-behind-its-ow.patch` | `3241a073066624606790fbb36702d320420281d8` | `09bd461d8ea9e049aed6ac253fb11d51ea4f9f50c773a95e7844c7e242aa817f` |

**What a student or teacher sees:** nothing. No screen shows it.

**What it keeps, once its switch is on:** one record for a student on a school day: account ID, class, the day, the website's version, the district. No time of day, count, device or place. Its page, with the privacy cost: `docs/plans/2026-12-30-which-days-a-student-opened-mathmaster.md`, inside the patch.

**The switch:** `studentUseDays` in `platformFlags/studentDataCapture`, a live setting, off. It is separate from the two that keep every answer.

**Kept until 31 July** (Q830): each school year's days are deleted that night. Each record carries its own date. The nightly job that already cuts the answer history does it, whether the switch is on or off, and a missed night is made up the next. A study takes its copy before then.

**A district's export** carries the day and leaves out when the record was written, which would have been a time of day. The purge at the end of a contract still deletes these records.

**The words for families and for the data exhibit are approved** (Q886; `docs/plans/pilot-capture-before-22-february.md`). Counsel decides whether families are told before it goes on. Turning it on is still the owner's yes by number.

**First load:** sign-in −1 byte, student Home +11, teacher Home +12 (compressed). The owner allowed it (Q833).

**Release:** functions and website, in either order. No rule, index, new function or schedule.

**Placing it beside the others:** it goes on cleanly after the first patch. After it, the second patch meets it in one place, the counts in `docs/commercial/data-map.md`. That page is written by a script: run `node scripts/generate-district-data-map.mjs` and take what it writes.

**Back out:** turn the switch off.

## Checks

- Against the real function and the database emulator: 8 of 8. Off, nothing is written; on, one record a day with the first opening's version; four tabs at once make one record; a student being deleted is not written back; a failing database costs the student nothing; on 31 July the year's days go for one district, and the night before nothing does.
- The nightly job itself, and the two switches for keeping answers, against the emulator: 8 of 8. One existing check of those switches now names the new switch too.
- Export and purge, by the real scripts against the emulator: 6 of 6. New tests: the export has no time, and the purge still deletes the record.
- Student deletion against the emulator: 78 of 78.
- Growth rewards, which share the call: every emulator test passes.
- The platform tests round it pass. Lint: no errors. The data map is up to date. The switch ledger: every hunk has a box.
- Database rules 590 of 590 and callable isolation 5 of 5, on the earlier cut; neither is touched by this one.
- All six pilot patches together, in the order 1, 2, 3, 5, 4, 6: only the data map met, as above; the pilot, district and Test Cycle tests pass on the result.
- The full platform suite: running; added here when done.

No test was skipped or loosened.

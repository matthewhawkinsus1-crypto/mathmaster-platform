# Pilots, fifth patch: growth between the start check and the end check, in the report

**Not to be placed or turned on before the owner's yes by number.** One patch. It goes on after the third pilot patch (`slice-patches/pilot-3-start-end-checks`).

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `0001-The-pilot-report-s-growth-between-the-start-check-an.patch` | `a161a901aaf1cdfd2cbc4f1574b456dcdb0afc80` | `6bbb26eeff1de42e0dd4c5096e8bf37c6067b2e7` | `750a2115bb6ac2c687a653672d42ab578d0e5c42cae9b15aa06e2e7645ff44d3` |

**What it says:** for the students who took both checks, the average at the start, the average at the end, the points between them, how many took both, and the share who gained.

- It is counted **once**, when the pilot's last week is stored and each end check's answers are out: released, with nobody still to take it. A student who leaves or is deleted later moves no figure.
- Under 10 students who took both: "not shown", and that class is in no figure of the pilot.
- Until it can be counted, the step that stores the weeks says which class it waits for, and why. A class whose end check will never be done can be left out by name.
- A class with no end check, whose start check the teacher opened without one for that class's own students (Q828), is not waited for, and says "not shown". A student it was opened for is not counted, even if they take an end check later.
- A class whose start or end check is archived is waited for and named, never passed over.
- **Averages print to the nearest 5,** and the points are the difference of the two. Exact ones, compared between two groups that differ by one student, would give that student's scores. An average that would print 100 or 0 prints "95 or more" or "5 or less".
- **The administrator** reads it by class key and for the pilot. **A teacher** reads their own students' two scores by name.

**Two things for the owner.** The headline number is coarser: "30 points" can be up to 5 away from the exact change, or up to 10 at the ends of the scale. And the words printed under the number are his of 11 December, except that "over 8 weeks" now says the pilot's own number of weeks. A pilot of six weeks would otherwise print a sentence that is not true.

**Not built:** a screen for the report. A teacher cannot see any of the report in MathMaster yet; it is read through its function.

**Release:** functions only. No website file, rule, index, new function or schedule, and no first-load bytes. **Back out:** turn `pilotReport` off.

## Checks

- The report's functions against the database emulator: 42 of 42, ten of them new. No earlier test was changed, and the report reads no more records than before for a pilot with no checks.
- The calculation: 14 new tests. The pilot tests: 76 of 76.
- **Mended after the audit's take:** one place looked students up by class in its own way, which the test that limits such places turned red in the full run. It now asks the shared way, class by class. What it reads is the same.
- Lint: no errors. The data map is up to date. The switch ledger: every hunk has a box.
- The full platform suite: to be run; added here when done.

One existing test lists the files that may load the report's calculation; it now names the new file too. No test was skipped or loosened.

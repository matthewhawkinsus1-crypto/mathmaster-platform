# Pilots, fifth patch: growth between the start check and the end check, in the report

**Not to be placed or turned on before the owner's yes by number.** One patch. It goes on after the third pilot patch (`slice-patches/pilot-3-start-end-checks`).

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `0001-The-pilot-report-s-growth-between-the-start-check-an.patch` | `2af7fe4f16aa5e06f8a8aba765517a0a0e5398a6` | `85ff5af45e5819f17abc455c2aaa56e4638a8d4d` | `84d53dd92c2f7f9ffce21b8c1ede5c615fc82dd2bb6c6e0434700a5be24ebc82` |

**What it says:** for the students who took both checks, the average at the start, the average at the end, the points between them, how many took both, and the share who gained.

- It is counted **once**, when the pilot's last week is stored and each end check's answers are released. A student who leaves or is deleted later moves no figure.
- Under 10 students who took both: "not shown", and that class is in no figure of the pilot.
- Until it can be counted, the step that stores the weeks says which class it waits for, and why. A class whose end check will never be done can be left out by name.
- A class whose start check the teacher opened without an end check (Q828) is not waited for, and says "not shown". A student it was opened for is not counted, even if they take an end check later.
- **The administrator** reads it by class key and for the pilot. **A teacher** reads their own students' two scores by name.

**One thing for the owner:** the words printed under the number are his of 11 December, except that "over 8 weeks" now says the pilot's own number of weeks. A pilot of six weeks would otherwise print a sentence that is not true.

**Not built:** a screen for the report. A teacher cannot see any of the report in MathMaster yet; it is read through its function.

**Release:** functions only. No website file, rule, index, new function or schedule, and no first-load bytes. **Back out:** turn `pilotReport` off.

## Checks

- The report's functions against the database emulator: 38 of 38, six of them new. No earlier test was changed, and the report reads no more records than before for a pilot with no checks.
- The calculation: 10 new tests. The pilot tests: 72 of 72.
- Lint: no errors. The data map is up to date. The switch ledger: every hunk has a box.
- The full platform suite: to be run; added here when done.

One existing test lists the files that may load the report's calculation; it now names the new file too. No test was skipped or loosened.

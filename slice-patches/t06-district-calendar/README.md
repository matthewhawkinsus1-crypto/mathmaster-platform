# Track 6: a district's own closed days and course list

**WITHDRAWN, 30 December 2026: take nothing from this folder.** The auditor found a fault in A that acts with the switch off: the copy of the weekly planner made at deploy would lack one file. It is cured, and every piece will be cut again, once, after the whole unit suite has finished on it. The sums below are the withdrawn ones.

Lane `claude/lane-t06-district-calendar`. Base `ad2e1ba374aa`. Apply with `git apply --index`, in the order A, B, D1, C1, C2, D2-AFTER-C; the workflow file any time
after B. On the integrator's trial use the two `-OVER-THE-TRIAL` files in place of A, D1, C1 and C2; the others are the same on both. `D2-SAVE-CLASS-ASKS-THE-LIST` is for D2 landing before C1; never both D2 files.

| File | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `A-CLOSED-DAYS-BY-DISTRICT.patch` | `3c295d7604f44ea06acf8c16924fd4c1a133955c2d2180f4555767248d4fb252` | the base | `e0e6a530627c` | `d7c637e68509` |
| `B-THE-CALENDAR-STORE.patch` | `d18b4fbad0fa43db9010badd30b2b6ad6e41292c275f65d361b98279e681c230` | A | `d7c637e68509` | `3280034ca2a3` |
| `D1-COURSE-LIST.patch` | `5afcb30aa35cd0c2d329b1386ff48be9ec887cc2aeeb6e728002b66332848e0f` | B | `3280034ca2a3` | `b8ea756a6cff` |
| `C1-CALENDAR-CALLABLE.patch` | `906de80a4bd1855a8f5e20e0e2004aebfa565c09d0dae19d8b2709dc7e296d54` | D1 | `b8ea756a6cff` | `b4f0ae7080bb` |
| `C2-CLOSED-DAYS-PAGE.patch` | `dd4fd00bc17b5124f6d4182b89fb848e0b2db92e2e145c26f05dbd7d4fd66abf` | C1 | `b4f0ae7080bb` | `a4a9070c1a63` |
| `D2-AFTER-C.patch` | `e1e50f3d7fb9dd67fa3b025e9ed3cf84fc1ca2c3ed3cac856d379d57cf7d3380` | C2 | `a4a9070c1a63` | `a1816326d971` |
| `D2-SAVE-CLASS-ASKS-THE-LIST.patch` | `3920ba8cce0998bf36b57e874dafcd3c0ffd4101a5fd02dd0d280a2267a3ec80` | D1, if D2 lands before C1 | `b8ea756a6cff` | `42775cb0e7fc` |
| `A-OVER-THE-TRIAL.patch` | `6a3a452ae9570bc3092e811ea5020bde9a90aa31881da1828194bfc4c79256d7` | the trial, 02 to 60 | `49ded93b210f` | `9776220cf66d` |
| `B-THE-CALENDAR-STORE.patch` | `d18b4fbad0fa43db9010badd30b2b6ad6e41292c275f65d361b98279e681c230` | A over the trial | `9776220cf66d` | `cca522e5ce4c` |
| `D1-OVER-THE-TRIAL.patch` | `aad36acec0a49336e4b055a34153cd43f87c5e71be5a3c77e0cb636997f36812` | B over the trial | `cca522e5ce4c` | `22fe117c2b43` |
| `C1-OVER-THE-TRIAL.patch` | `417bef817624fa2db1d840cd0b1ef5b4437ddbd5c0be390223cc7b7a6f5c05f3` | D1 over the trial | `22fe117c2b43` | `1e7e05a82dc2` |
| `C2-OVER-THE-TRIAL.patch` | `6541b2c10f61e676618077f8a290d34df1be3ed5fc87f7e682c8780b50902524` | C1 over the trial | `1e7e05a82dc2` | `c97ec5dbe147` |
| `D2-AFTER-C.patch` | `e1e50f3d7fb9dd67fa3b025e9ed3cf84fc1ca2c3ed3cac856d379d57cf7d3380` | C2 over the trial | `c97ec5dbe147` | `46174b20603e` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B, or later | `3280034ca2a3` | `bb26aa5b72ee` |

**Withdrawn, do not use:** B `eec435bd15ad`; D1 `a28bc6ac5bef`, over the trial `310aae63966e`; C1 `bbd22e7a1714`, over the trial `fd352bb04c86`. C2 and D2's files are the same as before, on new trees.

One switch, `OWN_CALENDAR` (`functions/shared/closedDays.mjs`), **off**. Off, the built site is the base's, file for file, at the end of the whole order, on the base and on the trial, and after each of A, B, D1 and C2.

- **A.** Every reader of the closed days asks by district. Another district is never given the shipped days.
- **B.** The server's store for a district's calendar, at `districts/{id}/settings/calendar`. Loaded by nothing. Every school year is kept, so
  that saving the next one never moves old work's dates.
- **D1.** A district's course list: what it leaves off is not offered for a new class or assignment. **Until D2 lands the server still takes
  such a course:** only the menus know.
- **C1.** The callable `districtCalendar`: a district's own administrator opens and saves its calendar. A new server function: functions are
  released with the website or before it. Off, it refuses before it reads anything.
- **C2. OWNER-GATED WORDS.** The page "Closed days & courses", a tab of Administration after Classes. Over the trial, patch 11's district
  administrator has the tab too. Pictures, on the made-up school: `pictures/`.
- **D2.** `saveClass` refuses such a course for a new class or a changed one. It changes `functions/accountsFunctions.js`, which is with the integrator.
- **WORKFLOW.** One CI step for `npm run test:own-calendar:emulator`, and its line in the test that lists those steps. The integrator's to place.

**Do not turn the switch on with these alone:** no browser holds its district's calendar from the sign-in yet (piece C3), and the functions that
work out due dates do not load it, so those would be refused. The boxes and the reasons: `docs/plans/switch-ledger/notes/own-closed-days.md`.

## The rules file, apart from the rest. NOT APPLIED

`RULES-ONLY-NOT-APPLIED-A-DISTRICT-READS-ITS-CALENDAR.patch`, sha256 `9ed8b7987d81311a83ccb4ef14ee1fd0cc48e9bb55af7ce890141acb9b3628ae`.
On the base: `e0e6a530627c` -> `df1660c8d761`. It applies unchanged over the trial's 02 to 60 and after A, B, D1 and D2.

- A district's own students, teachers and administrators may read `districts/{id}/settings/calendar`, one document at a time. Another
  district's people, a sign-in with no district and somebody signed out are refused. Nobody writes it from a browser. The document does
  not say who saved it: that is in the audit log alone. The rule has no switch.
- It is the integrator's file, and deploying rules needs the owner's yes for that one thing. **Nothing else here depends on it.**
- **Without it,** the calendar comes with the server's answer at sign-in. A teacher's page asks that question already, so it costs one more
  document read. A student's does not, so it costs one more call to the server each time a student's page opens, with two document reads,
  and a short wait. With the rule it is one document read for each person and no call.
- Held by `tests/rules/districtCalendarRules.test.mjs`: 12 tests; 9 of 9 breaks red. The whole rules suite passes on this cut, 628 of 628, and the 1,310 unit tests in files
  that read the rules.

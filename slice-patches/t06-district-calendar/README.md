# Track 6: a district's own closed days and course list

Lane `claude/lane-t06-district-calendar`. Base `ad2e1ba374aa`. Apply with `git apply --index`, in the order A, B, D1, D2; the workflow file any time
after B. On the integrator's trial use the two `-OVER-THE-TRIAL` files in place of A and D1; the others are the same on both.

| File | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `A-CLOSED-DAYS-BY-DISTRICT.patch` | `3c295d7604f44ea06acf8c16924fd4c1a133955c2d2180f4555767248d4fb252` | the base | `e0e6a530627c` | `d7c637e68509` |
| `A-OVER-THE-TRIAL.patch` | `6a3a452ae9570bc3092e811ea5020bde9a90aa31881da1828194bfc4c79256d7` | the trial, 02 to 60 | `49ded93b210f` | `9776220cf66d` |
| `B-THE-CALENDAR-STORE.patch` | `dda44f38649047fd3a550c266aee4b01795fd98c396cb47683b285719913cac3` | A | `d7c637e68509` | `44332dc45845` |
| `B-THE-CALENDAR-STORE.patch` | `dda44f38649047fd3a550c266aee4b01795fd98c396cb47683b285719913cac3` | A over the trial | `9776220cf66d` | `17bc6ce91472` |
| `D1-COURSE-LIST.patch` | `2340a7bacf1d755652f76a9ef5707f33bd1eefc4d0b03cc9a2e84ef3ed6b832c` | B | `44332dc45845` | `3dac0170dea2` |
| `D1-OVER-THE-TRIAL.patch` | `cc845664fde2f1c3247d05ff22a12bb88a1974947178d58b9da9e236fef63391` | B over the trial | `17bc6ce91472` | `0eca5ace87f6` |
| `D2-SAVE-CLASS-ASKS-THE-LIST.patch` | `3920ba8cce0998bf36b57e874dafcd3c0ffd4101a5fd02dd0d280a2267a3ec80` | D1 | `3dac0170dea2` | `284c9f0adfc0` |
| `D2-SAVE-CLASS-ASKS-THE-LIST.patch` | `3920ba8cce0998bf36b57e874dafcd3c0ffd4101a5fd02dd0d280a2267a3ec80` | D1 over the trial | `0eca5ace87f6` | `01ec4c531f22` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B, or later | `44332dc45845` | `898e4ad0a475` |

One switch, `OWN_CALENDAR` (`functions/shared/closedDays.mjs`), **off**. Off, the built site is the base's, file for file, after each of A, B, D1 and D2.

- **A.** Every reader of the closed days asks by district. Another district is never given the shipped days.
- **B.** The server's store for a district's calendar, at `districts/{id}/settings/calendar`. Loaded by nothing. Every school year is kept, so
  that saving the next one never moves old work's dates.
- **D1.** A district's course list: what it leaves off is not offered for a new class or assignment. **Until D2 lands the server still takes
  such a course:** only the menus know.
- **D2.** `saveClass` refuses such a course for a new class or a changed one. It changes `functions/accountsFunctions.js`, which is with the integrator.
- **WORKFLOW.** One CI step for `npm run test:own-calendar:emulator`, and its line in the test that lists those steps. The integrator's to place.

**Do not turn the switch on with these alone:** no browser is told its calendar yet (piece C), and functions other than `saveClass` do not load it,
so a due date would be refused. The boxes and the reasons: `docs/plans/switch-ledger/notes/own-closed-days.md`.

## The rules file, apart from the rest. NOT APPLIED

`RULES-ONLY-NOT-APPLIED-A-DISTRICT-READS-ITS-CALENDAR.patch`, sha256 `7495942455bb0de8a48f0db2be7603431073b4d0acd96eac63dc6d338d99862b`.
On the base: `e0e6a530627c` -> `63b84a481c49`. It applies unchanged over the trial's 02 to 60 and after A, B, D1 and D2.

- One line of `firestore.rules`: a district's own people may read `districts/{id}/settings/calendar`, one document at a time, as they read
  its bell schedule. Another district's people, a sign-in with no district and somebody signed out are refused. Nobody writes it from a
  browser. It has no switch.
- It is the integrator's file, and deploying rules needs the owner's yes for that one thing. **Nothing else here depends on it.**
- **Without it,** the calendar comes with the server's answer at sign-in. A teacher's page asks that question already, so it costs one more
  document read. A student's does not, so it costs one more call to the server each time a student's page opens, with two document reads,
  and a short wait. With the rule it is one document read for each person and no call.
- Held by `tests/rules/districtCalendarRules.test.mjs`: 9 tests, 3 of them failing before the line; 6 of 6 breaks red. The 1,310 unit tests in
  files that read the rules pass. The whole rules suite passes, 625 of 625.

# Track 6: a district's own closed days and course list

Lane `claude/lane-t06-district-calendar`. Base `ad2e1ba374aa`. Apply with `git apply --index`, in the order A, B, D1, C1, C2, D2-AFTER-C; the workflow file any time
after B. On the integrator's trial use the two `-OVER-THE-TRIAL` files in place of A, D1, C1 and C2; the others are the same on both. `D2-SAVE-CLASS-ASKS-THE-LIST` is for D2 landing before C1; never both D2 files.

| File | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `A-CLOSED-DAYS-BY-DISTRICT.patch` | `3c295d7604f44ea06acf8c16924fd4c1a133955c2d2180f4555767248d4fb252` | the base | `e0e6a530627c` | `d7c637e68509` |
| `B-THE-CALENDAR-STORE.patch` | `eec435bd15ad21362754455d710f627720012c5fc5a22a64f206e0872ed6fa16` | A | `d7c637e68509` | `47bcdd4e1258` |
| `D1-COURSE-LIST.patch` | `a28bc6ac5beff3d85400ee9bdb5f602b142b0d9ffcaea53279e4b1db8eb06e4d` | B | `47bcdd4e1258` | `68494cb1503a` |
| `C1-CALENDAR-CALLABLE.patch` | `bbd22e7a171484e3704b686271ea8c1d3d959aa7924c56076e1b006f4f7e2ba9` | D1 | `68494cb1503a` | `630652d51f87` |
| `C2-CLOSED-DAYS-PAGE.patch` | `dd4fd00bc17b5124f6d4182b89fb848e0b2db92e2e145c26f05dbd7d4fd66abf` | C1 | `630652d51f87` | `b39ba0c178d9` |
| `D2-AFTER-C.patch` | `e1e50f3d7fb9dd67fa3b025e9ed3cf84fc1ca2c3ed3cac856d379d57cf7d3380` | C2 | `b39ba0c178d9` | `af5aa0427963` |
| `D2-SAVE-CLASS-ASKS-THE-LIST.patch` | `3920ba8cce0998bf36b57e874dafcd3c0ffd4101a5fd02dd0d280a2267a3ec80` | D1, if D2 lands before C1 | `68494cb1503a` | `2bdd4290c695` |
| `A-OVER-THE-TRIAL.patch` | `6a3a452ae9570bc3092e811ea5020bde9a90aa31881da1828194bfc4c79256d7` | the trial, 02 to 60 | `49ded93b210f` | `9776220cf66d` |
| `B-THE-CALENDAR-STORE.patch` | `eec435bd15ad21362754455d710f627720012c5fc5a22a64f206e0872ed6fa16` | A over the trial | `9776220cf66d` | `b7f1aed13380` |
| `D1-OVER-THE-TRIAL.patch` | `310aae63966ec563958ebdc1dca7394487db04ef2d825471f762523536305787` | B over the trial | `b7f1aed13380` | `a8bd87a4681f` |
| `C1-OVER-THE-TRIAL.patch` | `fd352bb04c86a344f2cc9dceceb3c8ca7e099c60677a5cb7811ed666928d2c63` | D1 over the trial | `a8bd87a4681f` | `6d628def2ecc` |
| `C2-OVER-THE-TRIAL.patch` | `6541b2c10f61e676618077f8a290d34df1be3ed5fc87f7e682c8780b50902524` | C1 over the trial | `6d628def2ecc` | `0dd6b433a794` |
| `D2-AFTER-C.patch` | `e1e50f3d7fb9dd67fa3b025e9ed3cf84fc1ca2c3ed3cac856d379d57cf7d3380` | C2 over the trial | `0dd6b433a794` | `f2f2b61debc9` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B, or later | `47bcdd4e1258` | `141f8b121e6f` |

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

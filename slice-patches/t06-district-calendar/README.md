# Track 6: a district's own closed days and course list

Lane `claude/lane-t06-district-calendar`. Base `ad2e1ba374aa`. Apply with `git apply --index`, in the order A, B with the workflow file, D1, C1, C2, D2-AFTER-C, C3.
**B and the workflow file land in one step:** a unit test asks that CI runs every emulator suite, and is red with B alone. On the integrator's trial use the two `-OVER-THE-TRIAL` files in place of A, D1, C1 and C2; the others are the same on both. `D2-SAVE-CLASS-ASKS-THE-LIST` is for D2 landing before C1; never both D2 files.

| File | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `A-CLOSED-DAYS-BY-DISTRICT.patch` | `0951701423d204ea2b971ae1b37fa83a0a11bae318f58f4c03eb595aecb6b2f7` | the base | `e0e6a530627c` | `53fbe5db596a` |
| `B-THE-CALENDAR-STORE.patch` | `d18b4fbad0fa43db9010badd30b2b6ad6e41292c275f65d361b98279e681c230` | A | `53fbe5db596a` | `503ff3d99afc` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B, **in the same step** | `503ff3d99afc` | `ac21c722e6c6` |
| `D1-COURSE-LIST.patch` | `5afcb30aa35cd0c2d329b1386ff48be9ec887cc2aeeb6e728002b66332848e0f` | B and the workflow | `ac21c722e6c6` | `c8bb7049c0c8` |
| `C1-CALENDAR-CALLABLE.patch` | `906de80a4bd1855a8f5e20e0e2004aebfa565c09d0dae19d8b2709dc7e296d54` | D1 | `c8bb7049c0c8` | `45e5906b0520` |
| `C2-CLOSED-DAYS-PAGE.patch` | `4223f4e86e1f49658740958a2a2498d4cab6c51680caa6b010842cfc8bcf104a` | C1 | `45e5906b0520` | `0f33d6431c4b` |
| `D2-AFTER-C.patch` | `e1e50f3d7fb9dd67fa3b025e9ed3cf84fc1ca2c3ed3cac856d379d57cf7d3380` | C2 | `0f33d6431c4b` | `0ab49328edc7` |
| `C3-EACH-BROWSER-FROM-THE-SIGN-IN.patch` | `e0cf08e14cc20c25017b87aa5d29492efa16c87409a11e4439dd2b00fc18a41f` | D2-AFTER-C | `0ab49328edc7` | `5e37b169633c` |
| `D2-SAVE-CLASS-ASKS-THE-LIST.patch` | `3920ba8cce0998bf36b57e874dafcd3c0ffd4101a5fd02dd0d280a2267a3ec80` | D1, if D2 lands before C1 | `c8bb7049c0c8` | `1755a38d1e4b` |
| `A-OVER-THE-TRIAL.patch` | `3fa0bd0ce105695d7c53e1f89f391e55c981b4a0b34f70440385db93934837a7` | the trial, 02 to 60 | `49ded93b210f` | `d0c7a6f2edf7` |
| `B-THE-CALENDAR-STORE.patch` | `d18b4fbad0fa43db9010badd30b2b6ad6e41292c275f65d361b98279e681c230` | A over the trial | `d0c7a6f2edf7` | `d72f227ef0fd` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B over the trial, **in the same step** | `d72f227ef0fd` | `b9062f6ea9f2` |
| `D1-OVER-THE-TRIAL.patch` | `aad36acec0a49336e4b055a34153cd43f87c5e71be5a3c77e0cb636997f36812` | B and the workflow over the trial | `b9062f6ea9f2` | `74c3f9406d84` |
| `C1-OVER-THE-TRIAL.patch` | `417bef817624fa2db1d840cd0b1ef5b4437ddbd5c0be390223cc7b7a6f5c05f3` | D1 over the trial | `74c3f9406d84` | `6ddd95c94830` |
| `C2-OVER-THE-TRIAL.patch` | `c0246194ea7fd952b9ade10ee052e46b7c9bd2952bec9d855242392e7d12b2b6` | C1 over the trial | `6ddd95c94830` | `9fd742860c06` |
| `D2-AFTER-C.patch` | `e1e50f3d7fb9dd67fa3b025e9ed3cf84fc1ca2c3ed3cac856d379d57cf7d3380` | C2 over the trial | `9fd742860c06` | `a8bbb4160161` |
| `C3-OVER-THE-TRIAL.patch` | `945887513a24e7e394e6b7caf280e94919ab5d354e11e135f1a69c09a685f83a` | D2 over the trial | `a8bbb4160161` | `8b3c3f62d213` |

**Withdrawn, do not use:** A `3c295d7604f4`, over the trial `6a3a452ae957` (with the switch off, the weekly planner's copy lacked a file); C2 `dd4fd00bc17b`, over the trial `6541b2c10f61`. The other files are the same bytes as before, on new trees.

One switch, `OWN_CALENDAR` (`functions/shared/closedDays.mjs`), **off**. Off, the built site is the base's, file for file, at the end of the whole order, on the base and on the trial, and after each of A, B, D1 and C2.

- **A.** Every reader of the closed days asks by district. It also mends `scripts/sync-functions-weekly-planner.mjs`, which at deploy copies the weekly planner to the server and missed the new file. Another district is never given the shipped days.
- **B.** The server's store for a district's calendar, at `districts/{id}/settings/calendar`. Loaded by nothing. Every school year is kept, so
  that saving the next one never moves old work's dates.
- **D1.** A district's course list: what it leaves off is not offered for a new class or assignment. **Until D2 lands the server still takes
  such a course:** only the menus know.
- **C1.** The callable `districtCalendar`: a district's own administrator opens and saves its calendar. A new server function: functions are
  released with the website or before it. Off, it refuses before it reads anything.
- **C2. OWNER-GATED WORDS.** The page "Closed days & courses", a tab of Administration after Classes. Over the trial, patch 11's district
  administrator has the tab too. Pictures, on the made-up school: `pictures/`.
- **D2.** `saveClass` refuses such a course for a new class or a changed one. It changes `functions/accountsFunctions.js`, which is with the integrator.
- **C3. WITHDRAWN, do not use** `e0cf08e14cc2` or `945887513a24`: the auditor asked for four changes; they are made and it is being cut again. As a person signs in, their browser asks the callable for their own district's calendar and holds it before any
  screen is drawn. It is kept on the device by district for an hour, so only the first opening on a device waits, 5 seconds at most. With no
  answer the sign-in goes on, and another district is then shown weekends only, never the shipped days. It touches `AuthProvider.jsx` and `AppShell.jsx`.
- **WORKFLOW.** One CI step for `npm run test:own-calendar:emulator`, and its line in the test that lists those steps. With B, never after it.

**Do not turn the switch on with these alone:** the functions that work out due dates do not load a district's calendar yet, so those would be refused. The boxes and the reasons: `docs/plans/switch-ledger/notes/own-closed-days.md`.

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

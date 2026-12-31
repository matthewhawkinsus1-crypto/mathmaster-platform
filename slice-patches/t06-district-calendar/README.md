# Track 6: a district's own closed days and course list

Lane `claude/lane-t06-district-calendar`. Base `ad2e1ba374aa`. Apply with `git apply --index`, in the order A, B with the workflow file, D1, C1, C2, D2-AFTER-C, C3, C4.
**B and the workflow file land in one step:** a unit test asks that CI runs every emulator suite, and is red with B alone. On the integrator's trial use the two `-OVER-THE-TRIAL` files in place of A, D1, C1 and C2; the others are the same on both. `D2-SAVE-CLASS-ASKS-THE-LIST` is for D2 landing before C1; never both D2 files.

## ON THE LAUNCH LINE, 31 December 2026: use these there

The line has moved to `745b83aa9f33`, and A, D1 and C2 as cut for the base or the trial do not apply on it. In this order:

| File | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `A-ON-THE-LINE.patch` | `0337f91583adcf266da4e0bc1184271844caf01f7159c663f6ec7ae351ef4790` | the launch line `745b83aa9f33` | `948363335eb8` | `72b8120b8efd` |
| `B-THE-CALENDAR-STORE.patch` | `d18b4fbad0fa43db9010badd30b2b6ad6e41292c275f65d361b98279e681c230` | A | `72b8120b8efd` | `50926ffbcb01` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B, **in the same step** | `50926ffbcb01` | `2cbd7e4d51f7` |
| `D1-ON-THE-LINE.patch` | `4839430afae4f3f6f2a44d2f6a416d5c92594a3348e203c38166dc2b78d284cf` | B and the workflow | `2cbd7e4d51f7` | `717e0e157866` |
| `C1-CALENDAR-CALLABLE.patch` | `906de80a4bd1855a8f5e20e0e2004aebfa565c09d0dae19d8b2709dc7e296d54` | D1 | `717e0e157866` | `dbeb3b582257` |
| `C2-ON-THE-LINE.patch` | `4e9bc396e23a0db2488f630555404623c8ef19fff6f8fc0fe1bf7dab999d7d3c` | C1 | `dbeb3b582257` | `c8b0b700908f` |
| `D2-AFTER-C.patch` | `e1e50f3d7fb9dd67fa3b025e9ed3cf84fc1ca2c3ed3cac856d379d57cf7d3380` | C2 | `c8b0b700908f` | `12c8b464c7cc` |
| `C3-ON-THE-LINE.patch` | `e11940983348627ab2a8c50a5aa721472888520f46df19261b3e2c6f298ec5e2` | D2 | `12c8b464c7cc` | `6cb62fc7263b` |
| `C4-A-LESSON-STAYS-OPEN-UNTIL-THE-DAYS-ARE-KNOWN.patch` | `7b5ede69a3862a8352e8d15baca3c61490af26e43945217e013f906002c16eab` | C3 | `6cb62fc7263b` | `23109ac8c4d3` |

- What was joined by hand: neighbouring lines of the switches page and of ledger records, and one count of functions in a test. No code was changed for it.
- Switch ledger 0 at every step, measured from the line itself. Near tests 158 of 158 on the end tree. The built site with the switch off is the line's, file for file.
- First load (sign-in / student Home / teacher Home): the line 133,820 / 628,908 / 758,421; with these, switch off, the same; switch on, C3 with them, 134,099 / 629,913 / 759,823.
- Without C3, on `12c8b464c7cc`: the whole suites are green, tests/platform 25,757 (2 skipped) and tests/tools 2,165, none red; this track's emulator suite 20 of 20; lint 0. They apply on `a3d74e2c1dcc` too.
- **A to D2: the auditor says TAKE, nothing owed.** C2 waits for the owner's yes to its words, D2 for the integrator. **C3: TAKE too, on all three files;** it goes in after C2 and D2. The auditor's whole suite on this line with C3 is green (25,793 in tests/platform, 2,165 in tests/tools, none failed).
- They do not apply on main alone, which lacks the line's changes to the same files.

### When the line and these pieces reach main in ONE landing

The switch ledger is 0 from the line, from the first base and from the trial, each in one step to its end tree. **From main (`666581f983f9`) it is not:** the bare line is 0, but some lines of
these pieces stand beside lines of the line's own, and seen from main each pair is one change with no record. No code is wrong. In that case add ONE of these last, and only one:

| File | sha256 | Applies after | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `RECORDS-ONLY-ONE-LANDING-A-TO-C1.patch` | `8e9a9d8902f33d1027a33c1a68fecf011b6b88be87a5f7f04e1b6b890b8a73d1` | C1 | `dbeb3b582257` | `b83288f59be7` |
| `RECORDS-ONLY-ONE-LANDING-A-TO-D2.patch` | `a23793b02cda1f81bca063c772e0db32c0efe1a5ed56af7532feec825bc38332` | D2 | `12c8b464c7cc` | `f8df3b43c0a5` |
| `RECORDS-ONLY-ONE-LANDING-A-TO-C4.patch` | `f51ca48c24ed883d063d02fb7bb803ed36ce61cca0a274960c091a7590265f37` | C4 | `23109ac8c4d3` | `b0240d8e89d8` |

They change ledger records only. Each joined record keeps the words of every change in it, and the box of the one that acts, where one does. Checked as one commit on main: ledger exit 1 without, 0 with,
for all three. **If the line is on main first and these come after it, do not use them:** measured from the line, they fail. With another main or another line they must be made again. The auditor has read them: TAKE, nothing owed.

**Measured again on the newer main `06614a7ee2e2`: the same three files serve, unchanged.** Without them the ledger fails there in the same way (8 with no box, 23 gone); with each it passes. That merge of the line has clashes of its own in three ledger records, none of them these pieces' (`functions/lib/districtRecords.js.json`, `functions/lib/oneKnownDistrict.js.json`, `functions/shared/districtTenancy.mjs.json`); the measure took the line's side of all three, and with that the bare line passes too.

## On the first base and on the trial

| File | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `A-CLOSED-DAYS-BY-DISTRICT.patch` | `0951701423d204ea2b971ae1b37fa83a0a11bae318f58f4c03eb595aecb6b2f7` | the base | `e0e6a530627c` | `53fbe5db596a` |
| `B-THE-CALENDAR-STORE.patch` | `d18b4fbad0fa43db9010badd30b2b6ad6e41292c275f65d361b98279e681c230` | A | `53fbe5db596a` | `503ff3d99afc` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B, **in the same step** | `503ff3d99afc` | `ac21c722e6c6` |
| `D1-COURSE-LIST.patch` | `5afcb30aa35cd0c2d329b1386ff48be9ec887cc2aeeb6e728002b66332848e0f` | B and the workflow | `ac21c722e6c6` | `c8bb7049c0c8` |
| `C1-CALENDAR-CALLABLE.patch` | `906de80a4bd1855a8f5e20e0e2004aebfa565c09d0dae19d8b2709dc7e296d54` | D1 | `c8bb7049c0c8` | `45e5906b0520` |
| `C2-CLOSED-DAYS-PAGE.patch` | `4223f4e86e1f49658740958a2a2498d4cab6c51680caa6b010842cfc8bcf104a` | C1 | `45e5906b0520` | `0f33d6431c4b` |
| `D2-AFTER-C.patch` | `e1e50f3d7fb9dd67fa3b025e9ed3cf84fc1ca2c3ed3cac856d379d57cf7d3380` | C2 | `0f33d6431c4b` | `0ab49328edc7` |
| `C3-EACH-BROWSER-FROM-THE-SIGN-IN.patch` | `e183a7866439cb0e5ebe3471d3833ecb883e63b52e229f55e5bfb7d6d7a86684` | D2-AFTER-C | `0ab49328edc7` | `243fb25519ca` |
| `C4-A-LESSON-STAYS-OPEN-UNTIL-THE-DAYS-ARE-KNOWN.patch` | `7b5ede69a3862a8352e8d15baca3c61490af26e43945217e013f906002c16eab` | C3 | `243fb25519ca` | `dc1d6f2517de` |
| `D2-SAVE-CLASS-ASKS-THE-LIST.patch` | `3920ba8cce0998bf36b57e874dafcd3c0ffd4101a5fd02dd0d280a2267a3ec80` | D1, if D2 lands before C1 | `c8bb7049c0c8` | `1755a38d1e4b` |
| `A-OVER-THE-TRIAL.patch` | `3fa0bd0ce105695d7c53e1f89f391e55c981b4a0b34f70440385db93934837a7` | the trial, 02 to 60 | `49ded93b210f` | `d0c7a6f2edf7` |
| `B-THE-CALENDAR-STORE.patch` | `d18b4fbad0fa43db9010badd30b2b6ad6e41292c275f65d361b98279e681c230` | A over the trial | `d0c7a6f2edf7` | `d72f227ef0fd` |
| `WORKFLOW-B-RUNS-THE-SUITE.patch` | `6f1a8a1fdb0da5d73fe49b03a5fd0b9cf3d5d0e7d5ff15a6906a079098aebead` | B over the trial, **in the same step** | `d72f227ef0fd` | `b9062f6ea9f2` |
| `D1-OVER-THE-TRIAL.patch` | `aad36acec0a49336e4b055a34153cd43f87c5e71be5a3c77e0cb636997f36812` | B and the workflow over the trial | `b9062f6ea9f2` | `74c3f9406d84` |
| `C1-OVER-THE-TRIAL.patch` | `417bef817624fa2db1d840cd0b1ef5b4437ddbd5c0be390223cc7b7a6f5c05f3` | D1 over the trial | `74c3f9406d84` | `6ddd95c94830` |
| `C2-OVER-THE-TRIAL.patch` | `c0246194ea7fd952b9ade10ee052e46b7c9bd2952bec9d855242392e7d12b2b6` | C1 over the trial | `6ddd95c94830` | `9fd742860c06` |
| `D2-AFTER-C.patch` | `e1e50f3d7fb9dd67fa3b025e9ed3cf84fc1ca2c3ed3cac856d379d57cf7d3380` | C2 over the trial | `9fd742860c06` | `a8bbb4160161` |
| `C3-OVER-THE-TRIAL.patch` | `efb81ed70371127e9b4e5e162d0c64bdb2f61ab8c00ab3fa12092046d1b6c793` | D2 over the trial | `a8bbb4160161` | `b0ca7cc93c6c` |
| `C4-A-LESSON-STAYS-OPEN-UNTIL-THE-DAYS-ARE-KNOWN.patch` | `7b5ede69a3862a8352e8d15baca3c61490af26e43945217e013f906002c16eab` | C3 over the trial | `b0ca7cc93c6c` | `0919a5c973ce` |

**Withdrawn, do not use:** A `3c295d7604f4`, over the trial `6a3a452ae957` (with the switch off, the weekly planner's copy lacked a file); C2 `dd4fd00bc17b`, over the trial `6541b2c10f61`; C3 `e0cf08e14cc2` and `b6fae62d3717`, over the trial `945887513a24` and `37156326faae`. The other files are the same bytes as before, on new trees.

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
- **C3. The auditor says TAKE.** As a person signs in, their browser asks the callable for their own district's calendar and holds it before any
  screen is drawn. The server says whose it is. It is kept on the device by district for an hour, so only the first opening on a device waits, 5
  seconds at most. With no answer the sign-in goes on and the calendar is "not known yet": what is worked out from it is shown and not saved as
  final (an attendance extension, an exported grade, the principal's report, "everybody has finished", whether a student was late). When it comes,
  the open page follows it.
- **C4. The auditor says TAKE; needed before the switch goes on.** While the calendar is not known, a lesson stays open to a student with extra days, for a month
  at most, and is not called late: the server judges the answer. It also takes out of the first load what checks an extension's button and what draws the app
  again. Switch on, over the line: C3 alone +279 / +1,005 / +1,402, with C4 +215 / +1,011 / +1,228; every district pays it, for there is one built site.
  Another 8.1 KB is fetched while the sign-in screen stands. Off: 0 / 0 / 0. No new words.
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

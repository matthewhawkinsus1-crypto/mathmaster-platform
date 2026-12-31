# A second district from nothing: four patches

Base: `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627c`). **01 is HELD: it needs the integrator's go-ahead by file (lane-rules line 100).** 02 and 03 do not need it. Apply with `git apply --index`. They also apply, unchanged, on the launch trial's end. The list they come from: `LIST.md`. The walk's scripts: `walk/` (emulators only, inside the sealed rig).

| Patch | Tree after | What | Switch |
| --- | --- | --- | --- |
| `01-OPERATOR-TOLD-WHAT-THE-RECORD-DOES` | `13770d3a1276` | The record's tool and the readiness report say what is true of this checkout's switches | none: two operator tools, no screen and no server code |
| `02-ACTION-CENTER-KINDS-FOLLOW-THE-DISTRICT` | `d2c783723b10` | No Discipline Tracker, none of its three kinds in "Action type" | `SCREENS_FOLLOW_DISTRICT`, off |
| `03-NO-GRADEBOOK-QUESTION-WHERE-THERE-IS-NONE` | `eb959001d565` | A student's device asks for a gradebook average only where the district shows one | `SCREENS_FOLLOW_DISTRICT`, off |

**02 and 03 as a pair, on the bare base without 01:** the same two files. Trees after: `901943a04068`, then `2f9f1541bc78`. The table's trees are with 01 beneath.

**04 is cut on the launch trial and mends the usual view only,** because it changes two files the trial's patch 11 changes. Base: `ad2e1ba374aa` with the trial's files 02 to 33b, tree `613edd3ebc52`. Tree after: `0b0138ce10a4`. It also applies at the trial's end (`49ded93b210f`), not on the bare base.

| Patch | What | Switch |
| --- | --- | --- |
| `04-ON-THE-TRIAL-NEW-DISTRICT-SAYS-WHAT-IS-TRUE` | An administrator who teaches nothing is not told "No classes yet." in a district that has classes; the form for a new student leaves out what students "can no longer" do | `DISTRICT_SETUP_SCREENS`, off |

**05 has the integrator's go on `src/components/teacher/next/NewTeacherHome.jsx` (31 December), switched off.** `05-ON-THE-TRIAL-NEW-VIEW-HOME-FOR-AN-ADMINISTRATOR-WITH-NO-CLASS`: what 04 does for the usual view, for the new view's Home. Base the trial's 33b (`613edd3ebc52`), tree after `c9ea0f0767e2`; it applies with or without 04, and at the trial's end. Two lines of that file; behind `DISTRICT_SETUP_SCREENS`, off. Switch off: 744 built files, the same; first load unchanged. Switch on, sealed rig: right, and its button opens Administration. With the first-day switch on as well, that switch's own card is drawn instead (list, item 20).

**06 needs the integrator's word on the first-day patches' line, `src/app/teacher/TeacherWorkspace.jsx:560`. NOT TO BE APPLIED before it.** `06-ON-THE-TRIAL-NO-FIRST-DAY-STEP-FOR-AN-ADMINISTRATOR-WITH-NO-CLASS`: list, item 20. Base the trial's 33b (`613edd3ebc52`), tree in the status file. One line; it acts only with `TEACHER_FIRST_DAY` and `DISTRICT_SETUP_SCREENS` both on, and both are off. **Those two should not both be turned on before it lands.** **It goes with 05 or after it:** alone, it leaves the new view's old card. Only its test file changed after the switch-off build was compared.

**04, 05 and 06 on the line's posted end** (tree `d2941fbe7e47`, after 61): the same three files, unchanged. Each lands beside one of the line's own hunks, so counted from main one switch-ledger record per patch is joined by `04b`, `05b`, `06b`: records only, no code. Apply each right after its number; 04 with 04b can go without the rest. **04, 04b, 05 and 05b are READY; 06 and 06b wait for the integrator's word.** The ledger from main `23f5bdcca`, and from `666581f98`, is 0 after each pair.

| Step | sha256 | Tree after |
| --- | --- | --- |
| 04 | `aa7ceb8b8a88` | `06ddf5654ed3` |
| 04b | `63479540918d` | `1708f613660d` |
| 05 | `e5c37e2039e8` | `948fb99b8df7` |
| 05b | `8459572dba63` | `d2ab67577e74` |
| 06 | `609f3a672eb0` | `e292592b0cd8` |
| 06b | `06b9a038a4dd` | `a990b1c1b33a` |

## Which record files to use: it depends on what is on main

The switch ledger counts from what main holds when the work lands. A joined record is right for one count and wrong for the other, so no one tree passes both. Measured, each in one step:

| Landing | Files | Tree | Ledger |
| --- | --- | --- | --- |
| The line up to 61 is on main already; 04 and 05 land in one merge | 04, 05 and **no 04b, 05b** | `7f3db6d4ff66` | 0 from `d2941fbe7e47` |
| The same, where 04b and 05b are in already (`d2ab67577e74`) | then `ROW-114-LEDGER-RECORDS-FOR-ONE-LANDING-FROM-THE-LINES-END-61` (`e12399c4935f`), records only | `7f3db6d4ff66` | 0 from `d2941fbe7e47` |
| The line up to 61 and 04, 05 land together in one merge | 04, 04b, 05, 05b | `d2ab67577e74` | 0 from main `23f5bdcca`; **fails from `d2941fbe7e47`** |
| 06 as well, after the line | 04, 05, 06 and no "b" file | `7f6707a6b453` | 0 from `d2941fbe7e47` |
| The pass mark, `ad2e1ba374aa` on main already | the pass mark alone | `9eaa8bb79d67` | 0 from `ad2e1ba374aa`; **fails from `9c9f13f819e7`** |
| The pass mark, landing with that chain | then `GRADEBOOK-b-LEDGER-JOINED-RECORD-FROM-THE-CHAINS-START` (`099c71c93eb9`), records only | `081105f051af` | 0 from `9c9f13f819e7` |
| 02 and 03 | as they are | `2f9f1541bc78` | 0 from both |

The command: `npm run -s ledger:switches -- --base <commit>`.

**`GRADEBOOK-COUNTS-BELOW-BY-THE-DISTRICTS-PASS-MARK`, by itself on the bare base:** tree `e0e6a530627c` to `9eaa8bb79d67`. The count and its words, the green of a grade in the gradebook's table, and the low mark of the new view's class grid. Behind `SCREENS_FOLLOW_DISTRICT`, off. No grade changes. Switch off: 830 built files, the same; first load unchanged. It applies after 02 and 03; at the trial's 33b its code applies and one ledger record (`gradebookTabView.jsx.json`) needs joining. Audit: TAKE, switched off, the rig included. **READY.** The whole unit suite on its end tree: `tests/platform` 25,570, 25,568 passed, 0 failed, 2 skipped, no file killed; `tests/tools` 2,165 of 2,165.

**Withdrawn:** the pass mark as `06d8686b6a75` (it moved the count and not the colours). 01 as `c1fd017dc014`. It said a district is live "once written"; the server keeps its list for a minute, so it can be a minute later. 02 and 03 are the same files as before; only their trees moved.

The sha256 of each is in `SHA256SUMS`. What was run, with counts: the status file, `docs/handoffs/lanes/second-district.md`.

**Assertions changed, none loosened.** Three tests held the old words: `districtProfileFile`, the `districtRecords` suite (a comment) and the two-district rehearsal; they now ask for the note itself. One of them, "no note for a listed district", looked for the word INERT and could no longer have failed; it now looks for any note. `myTeamsGradesClient` held the line before the call; it now holds the new line too.

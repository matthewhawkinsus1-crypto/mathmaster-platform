# Polish fixes

- **State (2026-12-23, 11:20 UTC):** the owner said yes to polish groups 1 to 5 and 7 to 9. The landing set for them, `slice-patches/landing/`, is **not to be landed as it is**: it is cut again after pull requests #901, #925, #926, #928 and finding 57, and one patch in file 04 fails the large-text walk. Audit eight takes batches three and four, second cuts included. Batches five to nine, twenty-three patches, are audited; seven to nine, and batches ten and eleven, twelve patches, are audited too. All passed their full run and wait for the shared walks. Audit nine takes five of batch twelve, and has a second cut of the sixth.
- **#934 (Q264) joined with the main that #926, #958 and #954 leave:** `slice-patches/join-934-on-29a1c4f6/`. Audit eleven: confirmed.
- **The owner said yes to 117 rows (Q347, 24 December).** The landing set is split to match: `slice-patches/landing-approved/` (six files) then `slice-patches/landing-waiting/` (six files), approved too (Q351). All twelve may land when their checks are clean. Then the three files in `slice-patches/if-196-stays-out/` (Q399, Q384), once their full run is clean and audit nine has taken them. **Held:** row 147, until an audit confirms its checks.
- **Rows taken back from the polish walk's list of remainders, 24 December:**
  - **228, the gradebook on a phone: taken.** The columns cut off at the right.
  - **241, raw database text: taken.** Teacher screens first, in small patches: about 60 files under `src/` can put a raw error message in front of someone. Each one is to be seen in the product before it is mended.
  - **380, Manage roster: only the search is taken.** "Add a student" and a file upload make accounts, so they need a design and the owner's word. Not this lane's.
- **The same set cut at the end of the integrator's queue, with rows 525, 550 and 553 on top:** `slice-patches/landing-end-of-queue/`. With audit eight; the full run and the walks are going.
- **Landing files for batches five to twelve:** `slice-patches/landing-five-to-twelve/`, fourth cut, on main `5083a3cd6aac`, for when the owner says yes.
- **Where:** `slice-patches/README.md` has each patch, its picture, its numbers and its checks.
- **Before a batch goes to the lead:** the full test run, and the shared walks (forced colors, accessibility, large text) on everything together.
- **Next:** rows no other lane holds, checked first against `docs/handoffs/lanes/polish-from-lanes-lead.md` on `claude/lanes-lead`.

## Running table

"Row" is the polish walk's ranking (P) or this lane's own order from the lead (L).

| Row | Patch | State |
| --- | --- | --- |
| L | CALC-KEYS-IN-ORDER | In COMBINED-FOURTEEN |
| L | SAMPLE-NAME-IN-CREATE-ACCOUNT | In COMBINED-FOURTEEN |
| L | OPEN-FULL-STUDENT-RECORD | In COMBINED-FOURTEEN |
| P 82 | SUPPORT-REPORT-PRINTS | In COMBINED-FOURTEEN |
| P | STAAR-QUESTION-MENU | In COMBINED-FOURTEEN |
| P 19 | TIMED-NOTICES-CLOSE | In COMBINED-FOURTEEN |
| P 16 | DIFFERENT-VERSIONS-SAID | In COMBINED-FOURTEEN |
| P | WARMUP-BAND-COVERS-NOTHING | In COMBINED-FOURTEEN |
| P | PINNED-BARS-CLEAN-EDGES | In COMBINED-FOURTEEN |
| L, Q179 | START-TEST-CALM | In COMBINED-FOURTEEN |
| L | ACCOUNT-ERROR-TITLE | In COMBINED-FOURTEEN |
| P 7, 32, 39, 40 | CREATE-AND-ASSIGN-PLAIN-WORDS | In COMBINED-FOURTEEN |
| L, Q194 | TEST-TOOL-DIRECTIONS-NAMED | In COMBINED-FOURTEEN |
| P 24 | CLASSROOM-STEPS-IN-ORDER | In COMBINED-FOURTEEN |
| P 5 | GRADE-EXPORT-WITHOUT-TEAMS | Held: the teacher view stack carries it |
| P 35 | TEACHER-NOT-ADDED-YET | With audit eight again: "take" once its full run is clean |
| P 38 | AI-NOT-SET-UP | With audit eight again: "take" once its full run is clean. Its words are the server's, so it needs a functions deploy |
| P 21 | ASSIGNMENT-ROWS | With audit eight again: "take" once its full run is clean |
| List 1, 9 | GRADEBOOK-TABLE | With audit eight again: "take" once its full run is clean. Landing order below |
| List 1, 1 | PLANES-FIT | With audit eight again: "take" once its full run is clean |
| List 1, 2 | VIEW-STUDENT-WORK | With audit eight again: "take" once its full run is clean |
| 525 | SETUP-TITLE-ONCE | By itself, on main with #901. Audit eight: TAKE with the owner's yes; the full run is clean |
| 550 | NO-CLASS-TO-CHOOSE | By itself, on main with #901. Full run clean. Audit eight: TAKE with the owner's yes |
| 553 | NO-ROSTER-NOTICE-SPACE | By itself, on main with #901. Full run clean. Audit eight: TAKE with the owner's yes |
| List 1, 3 | PROJECTOR-EQUATION | Withdrawn, by the integrator's ruling: LC-DEMO-02 of the Live Challenge lane stands |
| List 1, 7 | SCREEN-NAMES | Dropped: the teacher view lane has it |
| List 1, 13 | EMPTY-ANSWER-BOX | Dropped: the question-screen lane has it. Mine also emptied the answer boxes of the graph question |
| List 1, 15, 16, 29 | REVIEW-FILLED-EXAMPLE | With audit eight. Goes in after COMBINED-FOURTEEN |
| List 1, 23 | NO-STAMP-OVER-ANSWER | Audit eight: take. Waits for the owner's yes |
| 45 | PLAIN-HOME-WORDS | Audit eight: take. Cut again with a stricter check only |
| 49 | LIVE-TILE-MATH | Cut again as audit eight asked: money stays. With audit eight |
| 196 | WEEKLY-PATH-WEEK | Audit eight: take. Waits for the owner's yes |
| 58 | GAME-OVER-PRIZE-LINE | Audit eight: take. Waits for the owner's yes |
| 86 | SIGN-CHART-WORDS | Audit eight: take. Waits for the owner's yes |
| 89 | REGRESSION-HEADER | Audit eight: take. Waits for the owner's yes |
| 26 | WEEKLY-PATH-READY | Audit eight: take. Waits for the owner's yes |
| 349 | PRINT-FROM-DARK-THEME | Audit eight: take. Waits for the owner's yes |
| New | QUESTION-OPENS-IN-PLACE | Audited, TAKE. Joined to main `5e709c6d28ac` as `QUESTION-OPENS-IN-PLACE-ON-5e709c6d2.patch` for #934 |
| #925 | FIX-925-CREATE-SCENE | On the pull request's branch |
| 12, 333, 336, 350 | | Dropped: other lanes have them |
| List 1, 4 | TEKS & Mastery's course | Dropped: the teacher data lane has it |
| List 1, 8 | The district's name in lesson files | Dropped: the content fixes lane has it |
| List 1, 28 | The red box on a practice lesson | Dropped: the assignments lane has it |
| List 1, 14 | "6x + 0 = 1x + 15" | Not built: the content fixes lane fixed it in the questions. 19 leftovers sent to them |
| List 1, 10 | INTEGRITY-BOX-AFTER-WORK | With audit eight. The owner said yes to the move (Q240) |
| 398 | UPGRADE-SAYS-IT-ONCE, UPGRADE-NAMES-THE-QUESTION | Batches five and six: audited, TAKE; full run and walks clean |
| 399 | NOTICES-ABOVE-THE-BUTTONS | Batch five: audited, TAKE; waits for the owner |
| 115 | PUBLISHED-COMES-FIRST | Batch five: audited, TAKE; waits for the owner. Meets ROW-194 of the student view screens lane: whichever lands second needs a join |
| 338 | MATRIX-TOO-FEW | Batch five: audited, TAKE; waits for the owner |
| 57 | HOME-BEFORE-FIRST-CLASS | Batch five: audited, TAKE; waits for the owner. The words of the "Administration" steps are another lane's |
| 389 | TOOLS-LIST-STAYS-PUT | Batch five: audited, TAKE; waits for the owner |
| 404 | DEMO-PATH-NAMED | Batch six: audited, TAKE; waits for the owner |
| 380 | ACCOUNTS-TAB-NAMED | Batch six, the tab's name only: audited, TAKE; waits for the owner |
| 241 | NO-DATABASE-TEXT | Batch six: audited, TAKE; waits for the owner |
| 55, 246 | | Dropped: the student screens lane has them |
| 420 | RECOVERY-SAYS-THE-CAP | Batch seven: audited, TAKE; full run and walks clean |
| N62 | TEAMS-TAB-WITHOUT-CLASSES | Batch seven: audited, TAKE; full run and walks clean |
| 419 | CLOSED-RECOVERY-NOT-READY | Batch seven, second cut: audited, TAKE; full run and walks clean |
| N65 | | Dropped: the grades 6 to 8 tools lane has a fuller fix |
| 416 | | Not worth a patch: it would save about 30 pixels, and the new student view replaces that header |
| 436 | WEEKLY-COUNT-AS-SET | Batch eight: audited, TAKE; full run and walks clean |
| 406 | LEFT-THE-LESSON | Batch eight: audited, TAKE; full run and walks clean |
| 449 | ADMIN-ANSWER-IN-SIGHT | Batch eight: audited, TAKE; full run and walks clean |
| 164 | ONE-COLOUR-MENU | Batch eight: audited, TAKE; full run and walks clean |
| 414 | LABEL-BESIDE-ITS-BOX | Batch nine: audited, TAKE; full run and walks clean |
| 441 | NEEDS-REVIEW-AGREES | Batch nine: audited, TAKE; full run and walks clean |
| 444 | PATH-GREETS-BY-NAME | Batch nine: audited, TAKE; full run and walks clean |
| 447, N5 | CLASS-PAGE-FOLLOWS-THE-BAR | Batch nine: audited, TAKE; full run and walks clean |
| N59 | NO-SEARCH-NO-MATCH | Batch nine: audited, TAKE; full run and walks clean |
| N75 | FIND-WITH-AND | Batch nine: audited, TAKE; full run and walks clean |
| 179 | ATTENDANCE-KEEPS-PLACE | Batch ten, second cut: audited, TAKE; full run and walks clean |
| 220 | ATTENDANCE-BY-LAST-NAME | Batch ten: audited, TAKE; full run and walks clean |
| 200 | CLASSES-SAID-ONCE | Batch ten: audited, TAKE; full run and walks clean |
| 190 | CLASS-MEMBERSHIP-IS-TEXT | Batch ten: audited, TAKE; full run and walks clean |
| 96 | FIND-KEY-FOR-THIS-COMPUTER | Batch ten: audited, TAKE; full run and walks clean |
| 92 | PERIOD-ONCE-IN-CHOICES | Batch ten: audited, TAKE; full run and walks clean |
| 457 | SESSIONS-PER-WEEK-NAMED | Batch eleven: audited, TAKE; full run and walks clean |
| 429 | BELL-TIMES-FOLLOW-THE-DAY | Batch eleven, second cut: audited, TAKE; full run and walks clean |
| N66 | AWARD-BUTTON-SAYS-AWARD | Batch eleven: audited, TAKE; full run and walks clean |
| 434 | CONVERSATION-NAMES-THE-STUDENT | Batch eleven: audited, TAKE; full run and walks clean |
| 309 | STATUS-UNDER-ITS-HEADING | Batch eleven: audited, TAKE; full run and walks clean |
| 310 | PREVIEW-SECTION-NAMED | Batch eleven: audited, TAKE; full run and walks clean |
| 400 | QUESTION-ARROWS-IN-SECTION | Batch twelve: audited, TAKE; full run and walks clean |
| N67 | PACING-PREVIEW-IN-WORDS | Batch twelve: audited, TAKE; full run and walks clean |
| 202 | FAILURE-NOTICES-TITLED-ONCE | Batch twelve, second cut: audited, TAKE; full run and walks clean |
| 249 | GRADES-TABLE-FITS | Batch twelve: audited, TAKE; full run and walks clean |
| 453 | COMBINE-SAME-NUMBER | Batch twelve: audited, TAKE; full run and walks clean |
| 431 | REPAIR-ANSWER-BESIDE-BUTTON | Batch twelve: audited, TAKE; full run and walks clean |
| 469, N78 | | Left: the accessibility review lane has patches |
| 460 | | Left: other lanes have patches on those files |
| 451, 452 | | Left: they need words from the owner |
| 248 | | Left: hiding a 100% leaves an empty list with a sentence that would be wrong |
| 277 | | Left: it needs a sentence from the owner |
| N73 | | Left: the help panel it names is not on main |
| 415 | ONE-NEXT-BUTTON | Batch thirteen: audited, TAKE once a full run is clean |
| 498 | PATH-WRONG-CHOICE-NO-TICK | Batch thirteen: audited, TAKE once a full run is clean |
| 477 | HOME-LEVEL-ONLY-WHEN-KNOWN | Batch thirteen: audited, TAKE once a full run is clean |
| 493 | none | Withdrawn: the goal setting lane has it (WEEKLY-PATH-TEACHER-SEES-THE-GIVEN-WEEK) |
| 499 | SUBMIT-STAYS-READY-TESTS | Engine change withdrawn: the Chromebook day lane's patch covers more. Only the browser check is offered, on top of theirs |
| 439 | GRADES-OPENS-ON-WORK | Batch thirteen: audited, TAKE once a full run is clean |
| 157 | STUDENT-ACCESS-READS-LEFT | Batch fourteen: audited, TAKE once a full run is clean. Explaining the whole way of getting students in needs words from the owner |
| 482 | REFERENCE-CLOSE-FITS | Batch fourteen: audited, TAKE once a full run is clean |
| 442 | ONE-UNIQUE-STUDENT | Batch fourteen: audited, TAKE once a full run is clean. The table is in landing group 1. The program words need the owner |
| 462 | INSPECTOR-SAYS-WHO-GRADED | Batch fourteen: audited, TAKE once a full run is clean |
| 378 | CONDUCT-FORM-WORDS, GRADE-EXPORT-WORDS | Batch sixteen: the owner's words (Q292, Q293); audited, TAKE once a full run is clean |
| 254 | TEKS-AND-TEST-BUTTONS-ON-ROW-509 | Batch fifteen: the first file is audited; this one, for after row 509: audited, TAKE once a full run is clean and `ROW-509` is on main. To be cut again once the tool-sample lane's series is on main |
| 252 | TOOL-BENCH-TITLE | Batch fifteen: audited, TAKE once a full run is clean |
| 127, 390 | TIMERS-NAME-THEIR-LESSONS | Batch fifteen: audited, TAKE once a full run is clean |
| 248 | LOWEST-DOLS-BELOW-FULL | Batch fifteen: audited, TAKE once a full run is clean. Two sentences for the owner |
| 83 | COUNTDOWN-IN-ITS-BOX | Withdrawn, by the integrator's ruling: LC-DEMO-06 of the Live Challenge lane stands |
| 244 | OFFLINE-WORDS-CLEAR-OF-BUTTONS | Batch fifteen: audited, TAKE once a full run is clean |
| 177 | none | Not mine: polish top twenty holds part of it, and the rest needs words from the owner |
| 290 | `PROJECTOR-TITLE-WHOLE` | Batch seventeen: audited, TAKE once a full run is clean |
| none (beside 290) | `PROJECTOR-LOBBY-START` | Batch seventeen, second cut: audited, TAKE once a full run is clean. "Start Challenge" could not be reached at large text |
| 490, first half | `COMBINE-HEADS-WHOLE` | Batch seventeen: audited, TAKE once a full run is clean. Second half not built: what the locked page should show is a decision |
| 511 | `CLEAR-FILTER-KEEPS-PLACE` | Batch seventeen: audited, TAKE once a full run is clean |
| 116 | none yet | Waits for two other lanes' patches on the same form to land |
| 124 | none | Given back: the hyphen is in the lesson's stored text |
| 371 | | For the owner, below |

### Landing order in the gradebook

`GRADEBOOK-TABLE` was cut on main `32a5b9bb4`, `INTEGRITY-BOX-AFTER-WORK` on `870b3d781`. In `src/app/teacher/gradebookTabView.jsx` the order is pull request #928, then Recovery cuts 2 to 4, then these two, which this lane cuts again on whatever main holds then.

### Owed at the next cuts

From the audits of batches five to ten:

- After #901, #925, #926 and #928: `PUBLISHED-COMES-FIRST`, `HOME-BEFORE-FIRST-CLASS` and `LEFT-THE-LESSON` need new cuts.
- `LEFT-THE-LESSON`: the note says "answered nothing". The count holds only finished questions, so a student who tried and left without finishing one still reads "Not started". Correct the note.
- `RECOVERY-SAYS-THE-CAP`: where a reduced workload leaves the original without a score, it would write "(original null%)".
- After #928, `ATTENDANCE-BY-LAST-NAME` needs a new cut. Its Attendance History check should start from a class that is not already in last-name order.
- `AWARD-BUTTON-SAYS-AWARD`: add a check that "Retry" goes away when the reason is taken out after a failed send.
- `FIND-WITH-AND`: add a test with a mark inside a word, such as "warm-up".
- The patches of one batch meet at the same line of the workflow file and its test. If they land together, cut the join.

## For the lead to decide or pass on

### A week that cannot be finished

My Math Path's weekly plan can ask for a skill with no published practice. The student then has no way to finish the week. `WEEKLY-PATH-READY` stops offering Start for it, but does not change what the week asks for. That is a rule, so it is the owner's to decide.

**Ruled:** the week skips a skill with no practice (Q253).

### Only Texas standards (row 371)

A visitor from another state finds only the Texas standards. No other state's standards are built in, and no screen says so. What should the product say to that visitor? The words are the owner's, so nothing is built.

### Weekly Path settings that never reach a student (rows 417, 436)

A teacher can set a class's due day, turn on "You select every session", and turn on college readiness. A student's app reads none of them. `WEEKLY-COUNT-AS-SET` passes on only the number of sessions and the day the week starts, because without those a week set to 5 or 6 cannot be started. The rest change what is given or what counts as late, and "You select every session" would leave a week empty, because there is nowhere to select them. Should a student's app follow them, or should they come off the teacher's page until it does?

### New sentences for the owner to read before they ship

| Where | The new words | Patch |
| --- | --- | --- |
| Home, foot of the page | "Needs your attention. No alerts right now. Students who are falling behind are not checked on Home: open Students to see them." | PLAIN-HOME-WORDS |
| The class page | "Class right now. This page shows who is here now. For grades, gaps and past work, open the full Gradebook." | PLAIN-HOME-WORDS |
| Weekly Path, Engagement column | "Not started yet", "In progress", "On Track" (once the week's sessions are done) | WEEKLY-PATH-WEEK |
| Weekly Path, when the week cannot be read | "This week's Path sessions could not be read just now, so what each student completed is not shown." | WEEKLY-PATH-WEEK |
| Weekly Path, above the table | "The weekly grade is 80% completion and 20% quality by default. Academic profile stands apart: a student can be above level and still not be doing the sessions." | WEEKLY-PATH-WEEK |
| Sign chart, above the chart | "Tap an interval to select it, or move to it with Tab and press Enter." | SIGN-CHART-WORDS |
| Live Challenge, the final podium when places are left empty | "Not every place is shown here. Your own final place is on your device." | A proposal only; nothing is built. The rule that keeps those places private stays |

### An empty Students page (seen with N59)

On Students, a teacher with no students reads "No students match that search.", though nothing was searched. Student Access had the same fault and already counts "0 students on the roster", so there the sentence was only taken away. Students counts nothing, so it needed a sentence of its own. **The owner said yes (Q294), and it is built as `NO-STUDENTS-YET`, batch sixteen:** "No students yet. Students appear here once they are added to one of your classes."

### Pages that do not exist

The walk's second row asks for links to privacy, terms and contact, at sign-in and in the account menu. No such page is published, so there is nothing to link to. No legal text has been written here.

| Page | What there is today | What is missing |
| --- | --- | --- |
| Privacy | Drafts only, such as `docs/commercial/privacy-at-a-glance-draft.md` | An approved text, and an address for it |
| Terms | Nothing found that is approved for use | The text |
| Contact | Nothing | An address the owner chooses (owner-decisions Q16) |
| Help | The teacher guides lane is writing the guides | Its address, when it lands |

The teacher view lane will put the four links in the account menu, above Log out, and in Find, once each page has an address. A visitor also looks for them at sign-in, before any account, so privacy, terms and contact must open without signing in.

### Notes in a secure Test (Q194, built)

The button never held a lesson's notes there. Lesson cards and Guided Notes are refused in a Test already. It held only the steps for working the answer tool, keyboard steps included, so hiding it would have taken those from every student. The owner chose the new name instead.

### Words that change, for the teacher guides

| Where | Today | With these patches |
| --- | --- | --- |
| Create and Assign, headings of steps 1 and 4 | A typed "1." and "4." | The same words, no typed number. No button is renamed |
| Google Classroom | "8. Grade passback monitor" | "Grades sent to Google Classroom", step 3 |
| Assignments, a row's label | "ONTIME" | "OPEN" |
| Assignments, a row | "Content V1" always | The version only when there is a newer one |
| Sign-in, a teacher not added yet | A form for a student ID and class code | "Ask your school's MathMaster administrator" |
| Secure Test, the tool's button | "Notes" | "How to use this tool" |
| Grades, "View Student Work" | A box titled "Student Scratchpad" | A box titled "Student Work" |

## What each fix found

## 1. The calculator's keys

- **Why:** the keypad is drawn four keys to a row. The scientific calculator put seven keys above the numbers, so every key after them slipped by one.
- **Where it shows:** at every width, on the scientific calculator, and wherever a "graphing" setting shows this keypad. That is ordinary assignments, STAAR practice and My Math Path.
- **Also found:** the square root calculator had ÷ × − + down the left side. It is fixed in the same patch.
- **Do live students meet it?** Yes. Any student whose support plan has "Calculator" gets the scientific one on every question, and so does anyone on a question set to it.
- **Unchanged:** the keys each calculator has, the basic calculator, and grades 6 and 7, which get none.
- **Left alone:** the basic and square root calculators still have "=" by itself on the last row (row 16 of the walk).

## 2. "Open full student record"

- **Which view, which pages:** both teacher views, and every page that opens a student's panel.
- **Why:** the button set a filter in the Gradebook. The student list never reads that filter, so it did not know whose record to open.
- **Re-cut 2026-12-22:** the first version added 86 bytes to every student's first load, because App held which record to open and students download App. The teacher's screens hold it now, and the student side is back to zero.
- **Now:** the record opens on Overview, with the name in view. If another class is chosen, the student's own class is chosen. If an assignment's window is behind the panel, it closes.
- **Is the record screen behind a switch?** No. It is the screen the row's own "Open" button shows today.

## 3. Example names

The boxes in four files now show made-up names: `src/SignInAccess.jsx:326-327`, `src/components/admin/PastedRosterDialog.jsx:193`, `src/ClassroomManagerV2.jsx:747` and `src/components/teacher/FamilyMessageCreator.jsx:303`.

These are not example text in a box, so they are reported and not changed:

| Where | What is there |
| --- | --- |
| `functions/shared/rolePolicy.mjs:26`, `functions/shared/rolePolicyIdentity.cjs:7` | A real address, and a working setting: the root administrator. Changing it would change who the root administrator is. |
| `src/demo/demoExperienceData.js:7-8` | A real-looking teacher name and address in the demo |
| `src/demo/demoExperienceData.js:24, 31, 38, 45, 52, 59, 66` | Real-looking student names in the demo |
| `src/components/teacher/DisciplineTracker.jsx:610` | A real-looking doctor's name, as an example in a label people see |
| `functions/shared/questionFamiliesMatrices.mjs:237, 244` | Two real-looking teacher names in a word problem |
| `src/components/rewards/ClassRewardRequestsPanel.jsx:29`, `src/components/admin/ClassesAdmin.jsx:15`, `src/classroomRosterMatching.js:106` | A real-looking name in a comment; nobody using the product sees it |
| `functions/shared/studentIdentity.mjs:20, 161, 227`, `functions/shared/studentAccountMerge.mjs:379`, `functions/shared/classModel.mjs:5`, `functions/shared/familyOutreach.mjs:94, 411, 423` | The same, in comments |
| `src/LoginScreen.jsx:307`, `src/SignInAccess.jsx:603` | General example addresses that name nobody |

Some test files hold real-looking names too. They were not part of this.

## Polish notes

Seen while fixing, and not fixed here. New ones go to the polish walk lane.

| Where | What | Why it matters |
| --- | --- | --- |
| Review before assigning, a section's version menu, at 1366 wide | "Different versions, same difficult" is cut in the menu | A cut word on the main job's last screen |
| Review before assigning, Delivery | "Run through the real adaptation engine…" | Written for a programmer |
| STAAR practice, laptop, page scrolled | The task card is pinned too low, leaves a blank gap above it, and touches "Learning goal" | Hidden bars are counted as if they were there |
| Assignment pages | "Create & Assign" on the button, "Create and Assign" on the screen | Two spellings of one thing |
| Secure Test, question page | The large gap between the work and Previous / Next is still there (walk row 89) | The way on is out of sight |
| Google Classroom, step 1 | "Not connected" is indented away from its heading | Looks like a slip |
| Teacher screens, usual view | The menu's group names are centred over left-aligned items | Looks unplanned |

## From the tester after the merge (main `60a4f37aa`, 24 December)

| Finding | State |
| --- | --- |
| After a student is permanently deleted, the sentence saying so is above the window | Reproduced: about 5,000 pixels up at 1366x768. Already cured by `ADMIN-ANSWER-IN-SIGHT` in `landing-approved/04-BATCH-EIGHT.patch`; the deletion is now in its browser check (`if-196-stays-out/17`) |
| Teacher accounts says each listed teacher gets "the full roster, every grade and every student's work" | Not true of what the code grants: a teacher reads the students assigned to them. Facts sent to the lead; the words are the owner's |

Row 241's next part, `REFUSED-CONTROLS-IN-WORDS` (batch nineteen), is published: with audit nine, and it waits for the owner. Row 576, the Teacher accounts words (Q421, Q425), is cut as `if-196-stays-out/19`: with audit nine, and its merge is a later yes.

Row 577, "Teacher review" over Submit, is cut as `if-196-stays-out/20`: with audit nine, and it waits for the owner. Row 578, the "recent work" sentence, is not built: the facts and two wordings are with the lead for the owner. The sentence is given to every skill that is not current, blocking, due, or mastered, with no look at whether there is any work in it.

The owner chose row 578's words (Q442). Its label is a second patch (Q451): "Extra practice" in place of "Review" for a skill the class has not reached. Both are in `slice-patches/after-928/`, files 3 and 4, and each merge waits for the owner. That folder is the one to land after #928.

## Rows 586, 590, 592 and 594, reproduced on the made-up school, 24 December

Main `df50a21a8` with the made-up school's files from the preview branch (`9e240cb46598`), school clock 16 December, 1366 wide. The browser could reach this machine only: it refused two real Firebase and Google hosts first, and the school then asked for none. All four are real. The owner answered the same day (Q460 to Q463): 594, 590 and 592 are built, in `slice-patches/after-928/next/`; 586 is cut after row 37 lands.

| Row | What the screen shows | Cause | What a cure changes |
| --- | --- | --- | --- |
| 586 | Uri Flores, A2.7D: 77%, "Meets", Medium confidence, 7 questions. The course reads "Meets", High confidence, 81%. The Gradebook has 26% on that lesson, and under it "9/29 answered, 83% on those" | Neither number is wrong. Mastery leaves out every unanswered question, even after the lesson closes (`masteryEngine.js:173`). The Gradebook says so; this screen does not | A new sentence. No number |
| 590 | Timeline on 16 December: "Dec 18, Solving Inequalities assigned. Released to the student's class", marked "Direct platform record" | `caseTimeline.js:116` never compares the opening day with today | Leaving the line out until the lesson opens needs no new words, but "Timeline (N events)" goes down |
| 592 | Castillo, Yael: "assigned 9 MathMaster activities... and completed 0". Two are past their last day. Six are open and one has not opened | `narrativeFacts.js` counts every status in "assigned" | Either the count of 9 or the sentence |
| 594 | "FOUNDATION GAPS 0, none blocking current work" beside "no evidence yet" | **Larger than the row says.** No code works this number out: `foundationGapDepth` is 0 unless a caller passes it, and none does. So it reads 0 for every student, with or without evidence | Taking the tile away, or working the number out |

**The same number, elsewhere.** The Path Simulator shows "Foundation gaps 0" too. The Action Center's "Prerequisite gaps are blocking grade-level work" and the small group for it can never appear. A student is never placed below the course because of a gap.

## READY ON MAIN

Q531 and Q532 are on main (#1014, Q558).

**The approved work of 23 and 24 December, five patches: READY.** Audit six: TAKE all five, 27 December, 17:06 UTC. Yeses: Q340 and Q400, Q353 and Q381, Q354 and Q393, Q287, Q431 (its functions release is a separate yes). Files, sha256 and trees for main `7205e19b49f0` and for the next main `54ecf00dcbd1`: `slice-patches/december-24/README.md`.

MIDDLE-SCHOOL-KEYS-STAY-RIGHT is on main (#1033).

**ASVAB-KEYS-SOLVE-THEIR-QUESTION and ASVAB-TABLES-ARE-SERVED: READY, wait for the owner's yes to merge.** Audit seven: TAKE both, 30 December. On main `98d633ee78cd`: sha256 `613a2dbd2f6a…`, tree `4dbeb5f08be7`, then `cb84ff349355…`, tree `016765cae1a3`. Functions package only; first load +0. `slice-patches/after-release/on-1033/README.md`.

**ASVAB-ONE-RIGHT-CHOICE-ANYWHERE (03) and COURSE-TABLES-NO-FIXED-PLACE (04): READY, wait for the owner's yes to merge.** Audit seven: TAKE both, 30 December. On main `7ee7fe4b1ead` with 01 and 02: sha256 `6bf4abcfb08d…`, tree `80a8b73e4be0`, then `0a64d83762e9…`, tree `5f8df7bbcb94`. Same README.

**STEP-KEPT-AS-THE-STUDENT-LEAVES: READY, waits for the owner's two yeses (first-load bytes; merge).** Audit seven: TAKE, 27 December. sha256 `c674d882aba7…`, tree `2d7a5e851132` on the next main `54ecf00dcbd1`. Lands after the CI set, together with that set's patch 16: `slice-patches/after-release/README.md`.

## Claim, 27 December 2026 (main `7205e19b49f0`)

The approved work of #970, #971, #972, #947 and #987, cut again, as the integrator asked. Built; `slice-patches/december-24/README.md` has the numbers. The long checks are done; audit six: TAKE, 27 December.

## Claim, 27 December 2026 (next main `54ecf00dcb`)

A step taken as the student leaves the question, in step-by-step algebra, from audit seven by the integrator. Built: `slice-patches/after-release/`. The long checks are done; audit seven: TAKE, 27 December.

## Claim, 30 December 2026 (main `9c66336b559e`)

A test that holds two repaired questions, Grade 6 and Grade 7, asked for by the integrator. Tests only. Built: `slice-patches/after-release/on-9c66336b/`. Audit seven: TAKE, 30 December.

## Claim, 30 December 2026 (pull request 1033's head `d0691f3778bc`)

ASVAB, two content patches asked for by the integrator: two marked answers put right, and the questions written with a table shown with it. Built: `slice-patches/after-release/on-1033/`. Audit seven: TAKE both, 30 December. Two more, 03 and 04, mend a question with two fitting choices and three tables whose right row never moved. Audit seven: TAKE both, 30 December.

## Claims, 25 December 2026 (main `bbd2fce5a9fd`)

Set A, files 5 to 11, the held screen line and the live tile maths are on main (#995, #997).

1. **MATH-SIGNS-IN-WORDS, on main (#1013, Q530).**
2. **Row 586, MASTERY-LEAVES-OUT-UNANSWERED, on main (#1013, Q530).** The words are Q463's. It no longer waits for row 37: the two go together.
3. **Row 241, REFUSED-SETTINGS-IN-WORDS, on main (#1013, Q530).** The files are in `src/app/teacher/controls/`; no open pull request has them, and the top twenty lane's held patch for contacts does not touch them.
4. **BELL-SCHEDULE-SAYS-NOT-SAVED, on main (#1013, Q530).** A refused "Save A/B Schedule" said nothing, so the new times looked saved.
5. **A save that waits for the internet says so (Q531, words approved), on main (#1014).** On main. One line each in `src/App.jsx` for three controls: #1005 has that file, but not those lines.
6. **My Math Path, when the check of what is published fails (Q532, sentence approved), on main (#1014).** After file 5.
## For the owner

1. `STEP-KEPT-AS-THE-STUDENT-LEAVES`: may it add 26 bytes (compressed) to the student Home's first load and 49 to the teacher's? Recommended: yes. It keeps a student's step.
2. The two ASVAB patches: may they merge? Recommended: yes. Two questions mark a wrong answer right today, and 57 are shown without their table. They reach students with a functions release, and in My Math Path after **Refresh ASVAB release**. Marks already given stay as they are.
3. Patches 03 and 04: may they merge? Recommended: yes. In 03 one ASVAB choice changes a word: "A repair bill of $450 was **raised** by $50 and then split into $40 payments. How many payments?" (it said "cut", which fitted the equation too). 04 needs a course Path release, and adds 0 bytes to first load before compression (+3 sign-in, +35 student Home, +40 teacher Home after it).

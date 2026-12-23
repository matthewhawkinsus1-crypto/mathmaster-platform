# Polish fixes, ready for audit

**Every patch here changes what people see today, so each needs the owner's own yes before it merges** (box (a) in the switch ledger). Each stands alone on its base. Apply with `git am`, or `git am -3` where another patch here is already in.

## Batch four

Twelve patches.

| Patch | What a person sees change | Who sees it |
| --- | --- | --- |
| `NO-STAMP-OVER-ANSWER` | A right answer no longer has a large tilted "CORRECT" drawn across it. | Students, laptop and phone |
| `REVIEW-FILLED-EXAMPLE` | Reviewing a lesson before assigning, each question is read with its numbers in ("For example: Solve 4x + 3 = −13"), not as "Solve {{equation}}", and the review counts the questions that differ one way. | Teachers, both views, laptop and phone |
| `WEEKLY-PATH-WEEK` | Weekly Path says "Not started yet", "In progress" or "On Track" from the week's sessions; before, everyone read "On Track" beside 0 done and 0%. | Teachers, both views, laptop and phone |
| `PLAIN-HOME-WORDS` | The foot of Home and the class page say what a teacher can do, not how the program loads. | Teachers, today's view, laptop and phone |
| `LIVE-TILE-MATH` | A live tile reads "√20 = 10", not its code, and gives a question one number. "Inspect answer" typesets the question. | Teachers, both views, laptop and phone |
| `GAME-OVER-PRIZE-LINE` | At the end of a Live Challenge, the line about the rewards can be read; it was near-white on white. | Students, laptop and phone |
| `SIGN-CHART-WORDS` | A sign chart names its expression and says once how to choose an interval; before, it said "-2 · expression = 0" and repeated the directions on every interval. | Students, laptop and phone |
| `REGRESSION-HEADER` | In classwork, the regression tool no longer says "Assessment Mode", its header is light, and Submit is on one line. | Students, laptop and phone |
| `INTEGRITY-BOX-AFTER-WORK` | In a student's grade details, the student's work comes first and the box that gives a 0% comes after it. | Teachers, both views, laptop and phone |
| `WEEKLY-PATH-READY` | My Math Path offers Start only for a skill that has practice. A session without any says it is being prepared. | Students, laptop and phone |
| `PRINT-FROM-DARK-THEME` | From the dark theme, a worksheet and a printed screen have dark ink; before, the title was almost white on white paper. | Teachers and students in the dark theme, on paper only |
| `QUESTION-OPENS-IN-PLACE` | On a slow computer, a question opens on its work; before, the page could scroll past it, and the turning planes opened with their top above the screen. | Students, laptop |

| Patch | sha256 | Cut on | Tree it gives |
| --- | --- | --- | --- |
| `NO-STAMP-OVER-ANSWER` | `59c3babfa76ae3502f83bbbd1427b705be8262e764123f167a250b32b9cca9e4` | `32a5b9bb4` | `db0861efcfecd0afa18e66df17a21d880b1d065a` |
| `REVIEW-FILLED-EXAMPLE` | `dbdd30f679a1c9eb65f63ea91b6127db37ee6bde5b93e296dfc437b59bb57da0` | the fourteen (`63a1f35add8d`) | `5ad412b0161b26fd87ebae15a37fa701fd0a4348` |
| `WEEKLY-PATH-WEEK` | `c0412f64e661629091439e1960191f298447dd6d1046e34876c2469edbdb8694` | `870b3d781` | `7a343388f65aa305e04212370a96c619b2c2891a` |
| `PLAIN-HOME-WORDS` | `f6840348f7239002af736f664469fc1dce037e73b91f7de0f9ccccb1cd0759f1` | `870b3d781` | `99a42654c2992ba4106a2240b497dc63da163700` |
| `LIVE-TILE-MATH` | `1d9591b26ca5ffea4b20f9be0cd901a8ec48da482232779b2f5dfc2d74895e5d` | `870b3d781` | `95fbdb0fe059bc459acb6cf45ec7962f766c4540` |
| `GAME-OVER-PRIZE-LINE` | `13d29cf329397ef106a1d0bd3655c6e0b79fa9b3a58b926c11fa9d51811a0fe0` | `870b3d781` | `c29db6ad726a5fadf0f3349516671e5c8c4a8c69` |
| `SIGN-CHART-WORDS` | `7b59f650e0d6bc4686a04154e71ff8e39d577c0762667174e6c301ece44b5118` | `870b3d781` | `de0b280fdb87322991f815d187cfb0980703c409` |
| `REGRESSION-HEADER` | `571af19472cde46b4df70b188f5624357203c938d1701d28896a2a1064618730` | `870b3d781` | `05e97626079ab01041119b396af48781abcc793d` |
| `INTEGRITY-BOX-AFTER-WORK` | `38f7f453e6191a302e2c3704a50288e82b6e48b623625d26519b05458a8bff20` | `870b3d781` | `2e541a84d88ba0116d31df0b32ff6c8930190723` |
| `WEEKLY-PATH-READY` | `073c3d9efe22ddf432b901ff077c52aaa8bdc1dfec46ca9cb6ab485ab18bb75c` | `870b3d781` | `fd2b4396ecb35a037278190c9afc8889e1c7272b` |
| `PRINT-FROM-DARK-THEME` | `2b35d3573a92053daf079f80a605c52f0308333ae8e326d8237fd68cb316aafa` | `870b3d781` | `351213652efa252582713c52a938ad61e655ebfb` |
| `QUESTION-OPENS-IN-PLACE` | `72cb22cef75ca938dce36aa29e21dcdff8d030626c2d96dfb78a6ab20f8922f2` | `5f52032a5` | `39760e9cbefc835f6a2d542c0df13a6580b484bd` |

Each applies alone on main `5f52032a5`, except `REVIEW-FILLED-EXAMPLE`, which needs `COMBINED-FOURTEEN` first: it carries on from `DIFFERENT-VERSIONS-SAID`.

`LIVE-TILE-MATH` and `VIEW-STUDENT-WORK` (batch three) each add a name to one list in `src/app/teacher/teacherPanelPrefetch.js`. Whichever lands second joins the two lists by hand.

`QUESTION-OPENS-IN-PLACE` changes one line of `src/app/student/assignmentWorkspaceView.jsx`, "Loading this question…", which gains a class name. Alone, it adds 187 bytes as written and 67 downloaded to the student home.

| Check, on main `5f52032a5` with the fourteen, batch three and these twelve (tree `c34eb17d9fc7`) | Result |
| --- | --- |
| Platform tests | 22,161 run, 22,159 pass, 0 fail, 2 skipped |
| Lint, build, switch ledger | Clean; built; exit 0 |
| Shared walks | Pass: forced colors (388 readings of 97 screens), large text for students and teachers, target sizes, nothing hidden under a bar. The accessibility certification and the teacher screen sweep (48 screens, 0 findings) ran before the projector was cut again, the scroll fix was added and EMPTY-ANSWER-BOX was taken out |

On main `e9327740c` all twelve still apply, `REVIEW-FILLED-EXAMPLE` after the fourteen. From batch three, `AI-NOT-SET-UP` and `PROJECTOR-EQUATION` clash there only in the switch ledger's records: keep both sides' lines, sorted by key.

**First load, fourteen and batches three and four together, against main:** downloaded, sign-in +80 bytes, student home +302, teacher home +520. As written: +363, +724 and +1,522. No baseline was raised.

| Patch | Browser check |
| --- | --- |
| `NO-STAMP-OVER-ANSWER` | `submitAndFinishJourneys.mjs` |
| `REVIEW-FILLED-EXAMPLE` | `reviewFilledExampleJourneys.mjs` |
| `WEEKLY-PATH-WEEK` | `weeklyPathThisWeekJourneys.mjs` |
| `PLAIN-HOME-WORDS` | `plainHomeWordsJourneys.mjs` |
| `LIVE-TILE-MATH` | `liveTileMathJourneys.mjs` |
| `GAME-OVER-PRIZE-LINE` | `assignmentChromeJourneys.mjs` |
| `SIGN-CHART-WORDS` | `signChartWords.mjs` |
| `REGRESSION-HEADER` | `regressionHeader.mjs` |
| `INTEGRITY-BOX-AFTER-WORK` | `integrityBoxAfterWork.mjs` |
| `WEEKLY-PATH-READY` | `weeklyPathReadySkills.mjs` |
| `PRINT-FROM-DARK-THEME` | `printFromDarkTheme.mjs` |
| `QUESTION-OPENS-IN-PLACE` | `questionOpensInPlace.mjs` |

**NO-STAMP-OVER-ANSWER**

![A right answer no longer has a large tilted "CORRECT" drawn across it](pictures/no-stamp-over-answer.jpg)

**REVIEW-FILLED-EXAMPLE**

![Reviewing a lesson before assigning, each question is read with its numbers in ("For example: Solve 4x + 3 = −13"), not as "Solve {{equation}}", and the review counts the questions that differ one way](pictures/review-filled-example.jpg)

**WEEKLY-PATH-WEEK**

![Weekly Path says "Not started yet", "In progress" or "On Track" from the week's sessions; before, everyone read "On Track" beside 0 done and 0%](pictures/weekly-path-week.jpg)

**PLAIN-HOME-WORDS**

![The foot of Home and the class page say what a teacher can do, not how the program loads](pictures/plain-home-words.jpg)

![The foot of Home and the class page say what a teacher can do, not how the program loads](pictures/plain-class-words.jpg)

**LIVE-TILE-MATH**

![A live tile reads "√20 = 10", not its code, and gives a question one number. "Inspect answer" typesets the question](pictures/live-tile-math.jpg)

![A live tile reads "√20 = 10", not its code, and gives a question one number. "Inspect answer" typesets the question](pictures/inspector-math.jpg)

**GAME-OVER-PRIZE-LINE**

![At the end of a Live Challenge, the line about the rewards can be read; it was near-white on white](pictures/game-over-prize-line.jpg)

**SIGN-CHART-WORDS**

![A sign chart names its expression and says once how to choose an interval; before, it said "-2 · expression = 0" and repeated the directions on every interval](pictures/sign-chart-words.jpg)

**REGRESSION-HEADER**

![In classwork, the regression tool no longer says "Assessment Mode", its header is light, and Submit is on one line](pictures/regression-header.jpg)

**INTEGRITY-BOX-AFTER-WORK**

![In a student's grade details, the student's work comes first and the box that gives a 0% comes after it](pictures/integrity-box-after-work.jpg)

**WEEKLY-PATH-READY**

![My Math Path offers Start only for a skill that has practice. A session without any says it is being prepared](pictures/weekly-path-ready-skills.jpg)

**PRINT-FROM-DARK-THEME**

![From the dark theme, a worksheet and a printed screen have dark ink; before, the title was almost white on white paper](pictures/print-from-dark-theme.jpg)

**QUESTION-OPENS-IN-PLACE**

![On a slow computer, a question opens on its work; before, the page could scroll past it, and the turning planes opened with their top above the screen](pictures/question-opens-in-place.jpg)

## Batch three

**Changed after the audit (2026-12-23).** All seven apply on main `5f52032a5`; the table below gives the main each was cut on.

| Patch | The change |
| --- | --- |
| `PROJECTOR-EQUATION` | Every equation is drawn whole. 4,363 different equations were measured and none is wider than its room; 299 were drawn on the real projector at five sizes. The cut before this one could lose the last digit: do not use it |
| `ASSIGNMENT-ROWS` | A paused, archived or Library row no longer also reads "OPEN" or "LATE" |
| `PLANES-FIT` | The axis names are at least 12 pixels tall on screen and the plane names 10.5, and no name is hidden behind a plane |
| `TEACHER-NOT-ADDED-YET` | The product is unchanged; a check was added that the sign-in card goes as soon as a role is chosen |
| `VIEW-STUDENT-WORK` | Re-cut on main `5f52032a5`, keeping main's new sentence for work that could not be opened |

| Patch | What a person sees change | Who sees it |
| --- | --- | --- |
| `PLANES-FIT` | The turning planes fit the screen: the whole picture and its three equations are in sight as the question opens, and no corner is cut. | Students, laptop and phone |
| `VIEW-STUDENT-WORK` | "View Student Work" shows the student's answer, the result and each step, to read only; before, it was an empty scratchpad box. | Teachers, both views, laptop and phone |
| `PROJECTOR-EQUATION` | In Solver Race, the projector shows the equation the class is solving; before, it showed only the directions. | The class projector and the teacher's round panel, every width |
| `GRADEBOOK-TABLE` | The gradebook's column heads no longer run together, and its pills stay on one line. | Teachers, both views, laptop and phone |
| `ASSIGNMENT-ROWS` | A row of the assignments list drops "Content V1" and "ONTIME", and an open one reads "OPEN". | Teachers, both views, laptop and phone |
| `TEACHER-NOT-ADDED-YET` | A teacher whose email is not added yet is told who can add it; before, they were asked for a student ID and a class code. | A new teacher, before they are in, laptop and phone |
| `AI-NOT-SET-UP` | Where the built-in AI is not set up, a teacher reads who to ask; before, the message named a server setting. | Teachers, both views, laptop and phone |

| Patch | sha256 | Applies on main | Tree it gives |
| --- | --- | --- | --- |
| `PLANES-FIT` | `cdc860c344691e780c4d1ca408d01f8c74cf1535f9d31d7689d191052c86ca8a` | `870b3d781` | `8fd404692a43fd34814e5414c3c2d35cac6da96e` |
| `VIEW-STUDENT-WORK` | `c3270de89f9c6e5db1f942e41739ff016da6beb7427039930ab67667c20b9862` | `5f52032a5` | `21d38627a83be3316538a69820080c1934d0ecf5` |
| `PROJECTOR-EQUATION` | `5c5bdfb8ba3c6238d78184c30eeaa73a184a71aed02b006f585e3d261766f248` | `870b3d781` | `0c258204b34fea37f29f37c5dd48e5dd7de9bbec` |
| `GRADEBOOK-TABLE` | `633aae768acb01780288fb6dff72e282e607aaf4f1acda470c6b4325f938b774` | `32a5b9bb4` | `dc2817fce2b9b7b9e315ed6a7384b0ea79ddbd2d` |
| `ASSIGNMENT-ROWS` | `50b0d10f3342d508578f859542d14c1f30a3562a03a67c55aa006a0d0301dc09` | `870b3d781` | `4e62e4d36d844becefd6f31e9b543e07a2b759bd` |
| `TEACHER-NOT-ADDED-YET` | `faa10d35b51cd5e488328a325ada9f82a00757ffa5c37c3cfe86d1bf0796f422` | `870b3d781` | `d359c3e980a59e35d78f658d8cac447b4bc57d0c` |
| `AI-NOT-SET-UP` | `f1264da670ec5f9f11902a18a88352fce7702b1efe9150c8a44a2b3f98231549` | `32a5b9bb4` | `008a8a82acfb118a37ea736fe56bb2765230a1c9` |

`AI-NOT-SET-UP` changes words the server sends, so they reach a teacher only after a functions deploy.

**Where they meet.** Each applies alone. Together they add tests side by side in the same two files, as batch two does. In `ASSIGNMENT-ROWS` one ledger record meets batch two's as well.

| Check, on the fourteen and these seven together (tree `329ac99ef47f`) | Result |
| --- | --- |
| Platform tests | 22,116 run, 22,114 pass, 0 fail, 2 skipped |
| Lint, build, switch ledger | Clean; built; exit 0 |
| Browser checks | The seven below pass there, and each failed on the old code |

| Patch | Browser check | Downloaded at first load: student home | teacher home |
| --- | --- | --- | --- |
| `PLANES-FIT` | `planesFitJourneys.mjs` | +13 | +17 |
| `VIEW-STUDENT-WORK` | `responseInspectorJourneys.mjs (R3)` | +22 | +285 |
| `PROJECTOR-EQUATION` | `liveChallengeProjectorEquation.mjs` | -7 | -21 |
| `GRADEBOOK-TABLE` | `gradebookTableJourneys.mjs` | -6 | -15 |
| `ASSIGNMENT-ROWS` | `assignmentRowsJourneys.mjs` | +15 | +8 |
| `TEACHER-NOT-ADDED-YET` | `teacherNotAddedJourneys.mjs` | +50 | +22 |
| `AI-NOT-SET-UP` | `aiNotSetUpJourneys.mjs` | -12 | -19 |

**First load of these seven, on top of `COMBINED-FOURTEEN`:**

| Page | As written | Downloaded |
| --- | --- | --- |
| Sign-in | 431,435 to 431,760 (+325) | 136,869 to 136,945 (+76) |
| Student home | 2,174,152 to 2,174,532 (+380) | 707,666 to 707,787 (+121) |
| Teacher home | 2,520,883 to 2,521,979 (+1,096) | 821,420 to 821,822 (+402) |

The aim is zero, and this misses it. The growth is two patches: TEACHER-NOT-ADDED-YET, whose page is part of what everyone loads before they are signed in, and VIEW-STUDENT-WORK, on the teacher's side. The single numbers above do not add up to these, because a compressed file moves by a few bytes whenever its text does. No baseline was raised.

**PLANES-FIT**

![The turning planes fit the screen: the whole picture and its three equations are in sight as the question opens, and no corner is cut](pictures/planes-fit.jpg)

**VIEW-STUDENT-WORK**

!["View Student Work" shows the student's answer, the result and each step, to read only; before, it was an empty scratchpad box](pictures/view-student-work.jpg)

**PROJECTOR-EQUATION**

![In Solver Race, the projector shows the equation the class is solving; before, it showed only the directions](pictures/projector-equation.jpg)

**GRADEBOOK-TABLE**

![The gradebook's column heads no longer run together, and its pills stay on one line](pictures/gradebook-table.jpg)

**ASSIGNMENT-ROWS**

![A row of the assignments list drops "Content V1" and "ONTIME", and an open one reads "OPEN"](pictures/assignment-rows.jpg)

**TEACHER-NOT-ADDED-YET**

![A teacher whose email is not added yet is told who can add it; before, they were asked for a student ID and a class code](pictures/teacher-not-added-yet.jpg)

**AI-NOT-SET-UP**

![Where the built-in AI is not set up, a teacher reads who to ask; before, the message named a server setting](pictures/ai-not-set-up.jpg)

## Batch two, on main `4d3a1e29f`

| Patch | What a person sees change | Who sees it |
| --- | --- | --- |
| `OPEN-FULL-STUDENT-RECORD` | "Open full student record" opens that student's record; before, it dropped the teacher back in the list. | Teachers, both views, every width |
| `SUPPORT-REPORT-PRINTS` | The Support Evidence Report prints; before, it came out as blank pages. | Teachers, both views, on paper only |
| `STAAR-QUESTION-MENU` | In STAAR practice, the menu by the question number opens over the question, not behind it. | Students, laptop |
| `TIMED-NOTICES-CLOSE` | "Warm-Up is active" and "Exit ticket is open" close when the student arrives; a student whose plan hides countdowns is not told the time left. | Students, laptop and phone |
| `DIFFERENT-VERSIONS-SAID` | The review before assigning says when questions come in different versions; before, it said "identical". | Teachers, both views, every width |
| `WARMUP-BAND-COVERS-NOTHING` | The yellow Warm-Up band no longer covers Previous, the question list and Next. | Students, laptop |
| `PINNED-BARS-CLEAN-EDGES` | The task card and the tool bar no longer cut the work into pieces. | Students, laptop |
| `START-TEST-CALM` | "Start Test" is the usual blue, and "Secure" is a grey label with a lock; both were red. | Students, laptop and phone |
| `ACCOUNT-ERROR-TITLE` | The title of "MathMaster could not load your account" can be read; its lines were printed over each other. | A student not yet in a class, laptop and phone |
| `CREATE-AND-ASSIGN-PLAIN-WORDS` | Create and Assign speaks to a teacher, not a programmer, and a first try that cannot work says what to do. | Teachers, both views, laptop and phone |
| `TEST-TOOL-DIRECTIONS-NAMED` | In a secure Test, the button "Notes" reads "How to use this tool", which is what it holds. | Students in a secure Test, laptop and phone |
| `CLASSROOM-STEPS-IN-ORDER` | The Google Classroom page counts its steps 1, 2, 3; before, it went from 1 to 8. | Teachers, both views, laptop and phone |
| `GRADE-EXPORT-WITHOUT-TEAMS` | In a district with no TEAMS link, Grade export opens the grade files; before, it opened a nearly empty page called "Sync". | Teachers in the new view, in a district with no TEAMS link |

| Patch | sha256 | Tree it gives on `4d3a1e29f` |
| --- | --- | --- |
| `OPEN-FULL-STUDENT-RECORD` | `649f843370f24c78466bb4f7e208c0e2cf1f5634f373a57ecaee287509ad63db` | `4a042904c1928c4cc6adc80a026dcfff8f1a242e` |
| `SUPPORT-REPORT-PRINTS` | `d4486cd230b2c35ace5fc737283bc82c95ac22693176b40abb199f4f270d6334` | `bc9485f76c251e47ee8f9ad171cf8359f2985454` |
| `STAAR-QUESTION-MENU` | `44728bc401b28f6ca970bb2ec129edf197287a34ceabb29294a1dc33df41d635` | `1aa06f1bf7663b746abacfcc4e4377b4a5467767` |
| `TIMED-NOTICES-CLOSE` | `8aa705ab16f37367251cb22b30896eb7a65b28c2fd220a7705504142047a9835` | `d07ab1396747e331a880f88982dca6aa363e296f` |
| `DIFFERENT-VERSIONS-SAID` | `c92d52d3bf86e5da42cf493a1feadc0b3e2ce5d2444b11752fffce77008e7425` | `95e3ec2176289c8fafbbb93b5b892991dd2d93c1` |
| `WARMUP-BAND-COVERS-NOTHING` | `934aead72d7d343ddd3e502be108ec3cf587f3794e79216a8708190ddc8e7af9` | `661bfe23b8e9d8556a2e8a2905994efdacefb181` |
| `PINNED-BARS-CLEAN-EDGES` | `26cca1babb41d1a4efdcb211e99a588a4eb92fe7b273113b6d14152510d4a8a6` | `4430bee1ea069ec3884d95b11d72efec607fe0a0` |
| `START-TEST-CALM` | `a2151dfda1f32bbc5a533b1807c407d8db39406691b82787c5f40b3a74077877` | `398f055f2ef5c2035ec27aea42d9434bf6267352` |
| `ACCOUNT-ERROR-TITLE` | `34be0e5cd299febb24a6477e657c005fd40721379c8d7c82540090b031d19e6b` | `dd86f9ccc08600ac8bcda4923ee42d2d44ecf1a9` |
| `CREATE-AND-ASSIGN-PLAIN-WORDS` | `20dfc5f45386bc7eff798fbda2c99cb25f1319c11cf4490874fddd9cdaa665bd` | `e41aad7a839217532407b770b3e71af401982a9e` |
| `TEST-TOOL-DIRECTIONS-NAMED` | `ffff51ce74b3c9ffaa36fef6f31f5201209086f42d7503cc0072e5c0977857e6` | `384b6da61f2c20351398dbf7896a3a66e41ce285` |
| `CLASSROOM-STEPS-IN-ORDER` | `85f34bfe8d4b6cccb66fa2b3b4fb5d9e6430a40643674d425143820f9aa783c2` | `1650c9c1e3871337e4f2fe96423c5a44e047ba4c` |
| `GRADE-EXPORT-WITHOUT-TEAMS` | `fbcb7b50a0db5bbaa7a208e6fdfecda6e1dc66191f95bfb6313a1c77a21f08fa` | `718cddb8290e695fa67f656f0a2d95aa2bfe6e5c` |
| `COMBINED-FIFTEEN` | `26f58cb609102d6d301ba8094f3441281719b777b16a6166374fc3f2a9f56ac0` | `2148f5027191de687125e9c975ccf12b3329bf43` |

### The one to open: `COMBINED-FOURTEEN`, on main `32a5b9bb4`

The fifteen without `GRADE-EXPORT-WITHOUT-TEAMS`, which is held: the teacher view stack carries that fix.

| | |
| --- | --- |
| sha256 | `33d0cc628c1668d2c8462fe9a6db5a357b3449366f3d867c34f0caab85a1bd65` |
| Tree it gives on `32a5b9bb4` | `63a1f35add8d81ef76a1f9ae60c45962b664c89d` |
| Platform tests on that tree | 22,110 run, 22,108 pass, 0 fail, 2 skipped |

| First load against `32a5b9bb4` | As written | Downloaded |
| --- | --- | --- |
| Sign-in | 431,517 to 431,435 (-82) | 136,884 to 136,869 (-15) |
| Student home | 2,173,760 to 2,174,152 (+392) | 707,552 to 707,666 (+114) |
| Teacher home | 2,520,352 to 2,520,883 (+531) | 821,251 to 821,420 (+169) |

**OPEN-FULL-STUDENT-RECORD is a new cut.** It replaces the one audit eight passed (`44cb712c…`), so it needs a second look. The new cut adds nothing to what a student downloads: which record to open is held by the teacher's screens, no longer by App.

**Patches that meet.** Several of these add tests side by side in the same files, and lines to the same ledger records. Alone, each applies cleanly. Together they conflict there, though never in what the product does. So `COMBINED-FIFTEEN.patch` holds all thirteen above and both of batch one with every conflict resolved: every test and every ledger line is kept. The checks below ran on its tree.

## The checks

Run on the tree of all fifteen together:

| Check | Result |
| --- | --- |
| Platform tests | 22,103 run, 22,100 pass, 1 fail, 2 skipped |
| The one failure | The lines of three ledger records were out of order in the combined series. Now in order, and `switchLedger.test.mjs` passes. No product file changed after the full run. Each patch alone passes that test too |
| Lint, build, switch ledger | Clean; built; exit 0 |
| First-load check | Within the baseline |
| Browser checks | Each one in the table below passes. `workViewOpenerCover.mjs`, a neighbour, passes on the combined tree. `secureExamNavigation.mjs` has 33 findings there. 31 are web fonts this container blocks. The other two are its backtrack journey, which stops at the same place on main |

Every browser check named below failed on the old code.

| Patch | Browser check | First load as written: student home | teacher home |
| --- | --- | --- | --- |
| `OPEN-FULL-STUDENT-RECORD` | `fullStudentRecordJourneys.mjs` | 0 | +139 |
| `SUPPORT-REPORT-PRINTS` | `supportReportPrintJourneys.mjs` | +100 | +100 |
| `STAAR-QUESTION-MENU` | `staarModeJourneys.mjs` | 0 | 0 |
| `TIMED-NOTICES-CLOSE` | `assignmentChromeJourneys.mjs (carriedIn)` | +219 | +219 |
| `DIFFERENT-VERSIONS-SAID` | `dol2ReviewHonorsJourneys.mjs` | 0 | 0 |
| `WARMUP-BAND-COVERS-NOTHING` | `assignmentChromeJourneys.mjs (warmupBand)` | +244 | +244 |
| `PINNED-BARS-CLEAN-EDGES` | `assignmentChromeJourneys.mjs (cleanEdges)` | -268 | -268 |
| `START-TEST-CALM` | `testCycleDevice.mjs` | 0 | 0 |
| `ACCOUNT-ERROR-TITLE` | `studentNameJourneys.mjs (N5)` | +106 | +106 |
| `CREATE-AND-ASSIGN-PLAIN-WORDS` | `createAndAssignWordsJourneys.mjs` | 0 | 0 |
| `TEST-TOOL-DIRECTIONS-NAMED` | `secureExamNavigation.mjs (toolTries)` | 0 | 0 |
| `CLASSROOM-STEPS-IN-ORDER` | `classroomStepsJourneys.mjs` | 0 | 0 |
| `GRADE-EXPORT-WITHOUT-TEAMS` | `gradeExportWithoutTeamsJourneys.mjs` | 0 | +53 |

**First load of everything here together, before to after:**

| Page | As written | Downloaded |
| --- | --- | --- |
| Sign in | 431,517 to 431,435 (-82) | 136,885 to 136,869 (-16) |
| Student home | 2,173,760 to 2,174,152 (+392) | 707,549 to 707,692 (+143) |
| Teacher home | 2,520,352 to 2,520,936 (+584) | 821,236 to 821,491 (+255) |

The aim is zero, and this misses it by 143 downloaded bytes for a student. The growth is TIMED-NOTICES-CLOSE and WARMUP-BAND-COVERS-NOTHING (the code that closes the pop-ups and moves the band), and smaller parts of SUPPORT-REPORT-PRINTS and ACCOUNT-ERROR-TITLE. No baseline was raised.

## The pictures, before and after

**OPEN-FULL-STUDENT-RECORD**

!["Open full student record" opens that student's record; before, it dropped the teacher back in the list](pictures/open-full-student-record.jpg)

**SUPPORT-REPORT-PRINTS**

![The Support Evidence Report prints; before, it came out as blank pages](pictures/support-report-prints.jpg)

**STAAR-QUESTION-MENU**

![In STAAR practice, the menu by the question number opens over the question, not behind it](pictures/staar-question-menu.jpg)

**TIMED-NOTICES-CLOSE**

!["Warm-Up is active" and "Exit ticket is open" close when the student arrives; a student whose plan hides countdowns is not told the time left](pictures/timed-notices-close.jpg)

**DIFFERENT-VERSIONS-SAID**

![The review before assigning says when questions come in different versions; before, it said "identical"](pictures/different-versions-said.jpg)

**WARMUP-BAND-COVERS-NOTHING**

![The yellow Warm-Up band no longer covers Previous, the question list and Next](pictures/warmup-band-below-nothing.jpg)

**PINNED-BARS-CLEAN-EDGES**

![The task card and the tool bar no longer cut the work into pieces](pictures/pinned-bars-clean-edges.jpg)

**START-TEST-CALM**

!["Start Test" is the usual blue, and "Secure" is a grey label with a lock; both were red](pictures/start-test-calm.jpg)

**ACCOUNT-ERROR-TITLE**

![The title of "MathMaster could not load your account" can be read; its lines were printed over each other](pictures/account-error-title.jpg)

**CREATE-AND-ASSIGN-PLAIN-WORDS**

![Create and Assign speaks to a teacher, not a programmer, and a first try that cannot work says what to do](pictures/create-and-assign-plain-words.jpg)

**TEST-TOOL-DIRECTIONS-NAMED**

![In a secure Test, the button "Notes" reads "How to use this tool", which is what it holds](pictures/test-tool-directions-named.jpg)

**CLASSROOM-STEPS-IN-ORDER**

![The Google Classroom page counts its steps 1, 2, 3; before, it went from 1 to 8](pictures/classroom-steps-in-order.jpg)

**GRADE-EXPORT-WITHOUT-TEAMS**

![In a district with no TEAMS link, Grade export opens the grade files; before, it opened a nearly empty page called "Sync"](pictures/grade-export-without-teams.jpg)

## Batch one, on main `d542afea7b2f`

Audit eight passed both of these as they are. They also apply on `4d3a1e29f`.

| Patch | sha256 | Tree it gives on `d542afea7` |
| --- | --- | --- |
| `CALC-KEYS-IN-ORDER.patch` | `2706968ae162ccdd254bf8586298947da096c34837a28a59f3e6408ae387e0e8` | `159327b1378a0eff566989ebd0de5541dc178d04` |
| `SAMPLE-NAME-IN-CREATE-ACCOUNT.patch` | `64285ae0e6814dbeb5d30abcb1dd6ee88aef217d42fd8980da42555211a21473` | `91c0df58d8e8dcff7f910d52c712c4ed64c16d82` |

### CALC-KEYS-IN-ORDER

**For the owner: the number keys on the student calculator now sit in the usual order, 7 8 9 over 4 5 6 over 1 2 3. This changes what students see today, so it needs your own yes.**

![Scientific calculator, before and after](pictures/calc-keys-staar.jpg)
![Square root calculator, before and after](pictures/calc-keys-square-root.jpg)

- Every calculator keeps exactly the keys it had. The basic calculator is unchanged, and grades 6 and 7 still get none.
- **Test:** `tests/browser/teacherWorkflow/calculatorKeypadJourneys.mjs` reads where the keys are on the screen: the four calculators at 1366x768, 390x844, 320x640 and with text at 200%, then My Math Path, an assignment and STAAR practice.
- **It fails when it should:** 16 findings on the old layout, and red on each of four planted faults (x to the y left out of the function rows, the root key first again, two numbers swapped, two signs swapped).

### SAMPLE-NAME-IN-CREATE-ACCOUNT

**For the owner: the example names shown in empty boxes, such as in Create student account, are now plainly made up. This changes what staff see today, so it needs your own yes.**

![Create student account, before and after](pictures/create-student-account.jpg)

- The old name is covered in the "before" picture on purpose.
- **To review the names:** the four source files are in the patch as binary changes, so the names being removed cannot be read in it. Apply it, then run `git diff d542afea7 -- src` on your own machine. Please do not paste that output anywhere public.
- **Test:** `tests/platform/sampleNamesAreInvented.test.mjs`. Its three tests all fail on the old names. A failure gives the file and line, never the name.

Batch one was checked with the old OPEN-FULL-STUDENT-RECORD on `d542afea7`: 22,085 platform tests, 22,083 pass, 0 fail, 2 skipped.

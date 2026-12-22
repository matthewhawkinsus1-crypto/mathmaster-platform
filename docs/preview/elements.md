# Everything a student meets, and whether the preview shows it

Each row was opened in the new student view at laptop size (1366 × 768) and its picture looked at. **Phones were not checked row by row.** Everything is made up, and none of the new screens are audited.

To see most of it in one place: **Devon Hale → New student view → Assignments → Everything in One Lesson**. It has the notes, both moving examples, every way to answer, the tools, and STAAR mode in Practice. Its Warm-Up and exit ticket are left out so it works at any hour; those are in Oakley Garza's lessons, whose class starts when you press Start fresh.

Some rows need a special moment (a class about to end, a full device). They were made for the picture by `node scripts/preview-elements-walk.mjs`, and are marked ◦: you will not meet them by clicking around.

| Element | In the new view | What to know | Picture | Lane | File |
| --- | --- | --- | --- | --- | --- |
| Pre-Flight | not opened here | A teacher's screen; students never see it. The tick for fill-in notes is there. The preview's walk does not open it |  | none | `src/components/teacher/LessonPreflightModal.jsx` |
| Start | yes | Home, the list and the assignment page | [picture](elements/start.jpg) | screens | `src/components/student/next/StudentNextHome.jsx` |
| Sections and question numbers | yes |  | [picture](elements/sections.jpg) | question frame | `src/app/student/next/StudentQuestionFrame.jsx` |
| Typed answer | yes |  | [picture](elements/typed.jpg) | question frame | `src/components/question/RichQuestionRuntime.jsx` |
| Pick one | yes |  | [picture](elements/one-choice.jpg) | question frame | `src/components/question/RichQuestionRuntime.jsx` |
| Pick two | yes |  | [picture](elements/select-two.jpg) | question frame | `src/tools/responseFormats` |
| Drop-down | yes |  | [picture](elements/drop-down.jpg) | question frame | `src/tools/responseFormats` |
| Tiles in boxes | yes |  | [picture](elements/tiles.jpg) | question frame | `src/tools/responseFormats` |
| Match table | yes |  | [picture](elements/table.jpg) | question frame | `src/tools/responseFormats` |
| Graph a line | yes |  | [picture](elements/graph-a-line.jpg) | question frame | `src/tools/graphing2` |
| Step by step (Step Algebra) | **broken**, small | It works, but can open scrolled so its top row (Target, Simplify, Start over) is under the bar. Not every time | [picture](elements/step-algebra.jpg) | question frame | `src/StepByStepAlgebraCore.jsx` |
| Balance board | yes | The same scroll can happen | [picture](elements/balance-board.jpg) | question frame | `src/StepByStepAlgebraCore.jsx` |
| One question in several steps | yes | The third step's name is cut off by Open Work View | [picture](elements/in-steps.jpg) | question frame | `src/platform/workflow/WorkflowRunner.jsx` |
| Drawn work as an answer | not built | Only the Scratchpad can be drawn on, and it is not an answer |  | none yet | none |
| Calculator | **broken**, small | It opens over the work and the tools on a laptop. It can be dragged | [picture](elements/calculator.jpg) | question frame | `src/components/assessment/GraphingCalculatorPanel.jsx`, `src/components/CalculatorPanel.jsx` |
| No calculator allowed | yes | The button turns red | [picture](elements/no-calculator.jpg) | question frame | `src/components/CalculatorPanel.jsx` |
| References | **broken**, small | It opens, but the work is squeezed: Open Work View covers the question's title | [picture](elements/references.jpg) | question frame | `src/components/assessment/AssignmentReferenceSheet.jsx` |
| Scratchpad | yes |  | [picture](elements/scratchpad.jpg) | question frame | `src/ScratchpadOverlay.jsx` |
| Work View | yes |  | [picture](elements/work-view.jpg) | question frame | `src/tools/shared/RegisteredToolWorkView.jsx` |
| STAAR mode, with notepad and line reader | yes | It keeps today's STAAR screen. The task card covers the top of the work. The walk sees the notepad and line reader buttons and does not press them | [picture](elements/staar.jpg) | question frame | `src/components/staar/StaarShell.jsx` |
| Hint | yes |  | [picture](elements/hint.jpg) | question frame | `src/QuestionEngine.jsx` |
| Tries and "Not quite" | yes |  | [picture](elements/not-quite.jpg) | question frame | `src/QuestionEngine.jsx` |
| Tips (step help) | yes | Behind Notes, under the notes | [picture](elements/tips.jpg) | moving explanations | `src/GuidedClassworkCoach.jsx` |
| Read aloud | yes | The button was pressed; the voice was not listened to | [picture](elements/read-aloud.jpg) | question frame | `src/components/student/supportTools/SupportToolsTray.jsx` |
| Translation ◦ | yes | For a student with Spanish | [picture](elements/translation.jpg) | question frame | `src/components/question/RichQuestionRuntime.jsx` |
| Accommodations: large text, high contrast ◦ | **broken**, small | "Warm-Up open" is cut to "Warm-Up o…", and "Assignments" is wider than its button | [picture](elements/large-text-contrast.jpg) | question frame and frame | `src/app/student/next/StudentQuestionFrame.jsx` |
| Accommodation: extra time ◦ | yes | Oakley Garza: later dates, and no pack-up line while the exit ticket is open | [picture](elements/exit-ticket.jpg) | question frame | `src/app/student/studentShellViews.jsx` |
| Warm-Up and its timer | yes | "Continue to Classwork" is cut off in the tools column | [picture](elements/warm-up.jpg) | question frame | `src/app/student/studentShellViews.jsx` |
| Exit ticket and its timer ◦ | yes | The pop-ups cover part of the work | [picture](elements/exit-ticket.jpg) | question frame | `src/app/student/studentShellViews.jsx` |
| Exit ticket after it closes ◦ | yes |  | [picture](elements/exit-ticket-closed.jpg) | question frame | `src/app/student/assignmentWorkspaceView.jsx` |
| Late Pass and reopening | yes |  | [picture](elements/late-pass.jpg) | screens | `src/components/student/rewards/UseLatePassDialog.jsx` |
| Recovery (second chance) ◦ | yes | The door says "Recovery ready". The second try itself was not started here | [picture](elements/recovery.jpg) | question frame | `src/components/student/SectionRecoveryPanel.jsx` |
| My answers, while work is open | yes |  | [picture](elements/my-answers.jpg) | screens | `src/components/student/next/StudentNextAssignment.jsx` |
| My answers and solutions, after it closes | **not shown here** | It says "could not be loaded": the made-up school has no stand-in for the answers service. Not a fault of the screen | [picture](elements/closed-work-answers.jpg) | preview | `src/components/student/ReviewMyWork.jsx` |
| Grades | not built in the new look | Today's Grades inside the new frame, so there are two menus | [picture](elements/grades.jpg) | frame | `src/components/student/StudentGradeCenter.jsx` |
| A grade the teacher holds | yes |  | [picture](elements/held-grade.jpg) | screens | `src/components/student/next/StudentNextAssignment.jsx` |
| Points and rewards | not built in the new look | Today's screen inside the new frame, two menus. Both demo students have 0 points | [picture](elements/rewards.jpg) | frame | `src/components/student/rewards/StudentRewardsCenter.jsx` |
| My Math Path | not built in the new look | Today's screen inside the new frame, two menus | [picture](elements/my-math-path.jpg) | frame | `src/components/student/MyMathPathApp.jsx` |
| My goal | not in the preview | The panel needs three stand-ins the made-up school does not have: `getMyGoal`, `suggestMyGoals`, `setMyGoal`; its district switches would need to be on here too |  | goal setting | branch `claude/lane-goal-setting-build`, `slice-patches/evidence/E2.patch` |
| Joining a Live Challenge ◦ | yes | Joining and waiting. The game itself needs the real server | [picture](elements/live-challenge.jpg) | none yet | `src/components/liveChallenge/LiveChallengeStudent.jsx` |
| Live Challenge sound ◦ | yes, not heard | The "Sound on" button is there. No round runs here, so no sound was played | [picture](elements/live-challenge.jpg) | Live Challenge sound | `src/platform/liveChallenge/liveChallengePlayerSound.js` |
| Spotlight (presenting) ◦ | **broken** | On a laptop the request appears above the part of the page on screen, so a student working on a question may not see it. Today's view does this too. Presenting itself was not tried | [picture](elements/spotlight.jpg) | question frame or frame | `src/app/student/studentShellViews.jsx` |
| Leave a question for my teacher | yes | Inside Hint; on the exit ticket, "Ask" | [picture](elements/ask-my-teacher.jpg) | question frame | `src/QuestionEngine.jsx` |
| Pack-up line ◦ | yes | The page opened scrolled down to Submit | [picture](elements/pack-up.jpg) | frame | `src/app/student/studentShellViews.jsx` |
| Test Cycle ◦ | yes | The Corrections card. Taking the Test was not tried | [picture](elements/test-cycle.jpg) | none yet | `src/components/student/TestCycleCard.jsx` |
| Work that is not saved ◦ | yes | On a one-answer question | [picture](elements/not-saved.jpg) | question frame | `src/platform/performance/durableActionOutbox.js` |
| Being offline | not shown here | The made-up school accepts every save, even offline |  | preview | `src/platform/persistence/workspaceDraftSync.js` |
| Logging out with unsent work ◦ | yes |  | [picture](elements/log-out-with-unsent-work.jpg) | frame | `src/components/student/StudentIdentityBar.jsx` |
| Moving example: an equation | yes | Switched on in the preview only | [picture](elements/moving-equation.jpg) | moving explanations | `src/platform/supports/workedExample/MovingBoard.jsx` |
| Moving example: a graph | yes | Switched on in the preview only | [picture](elements/moving-graph.jpg) | moving explanations | `src/platform/supports/workedExample/planeReplay.js` |
| Fill-in guided notes | yes | Switched on in the preview only. The bar says "Question 1" while the notes are open | [picture](elements/notes.jpg) | moving explanations | `src/platform/notes/ClassworkNotes.jsx` |

"Preview" in the Lane column means this preview's own made-up school would need a stand-in. "None yet" means no lane I know of owns it.

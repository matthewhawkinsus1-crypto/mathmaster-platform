# Everything a student meets, and whether the preview shows it

Each row was opened in the new student view at laptop size (1366 × 768) and at phone size (390 × 844), and both pictures were looked at. On a phone the tools are behind the **Tools** button. Everything is made up, and none of the new screens are audited.

To see most of it in one place: **Devon Hale → New student view → Assignments → Everything in One Lesson**. It is one whole day: a Warm-Up, the notes, both moving examples, every way to answer, the tools, STAAR mode in Practice, and an exit ticket. Class starts when you press **Start fresh**: the Warm-Up is open for the first 15 minutes, and then the exit ticket for 30.

Some rows need a special moment (a class about to end, a full device). They were made for the picture by `node scripts/preview-elements-walk.mjs` (add `--phone` for the phone's), and are marked ◦: you will not meet them by clicking around.

| Element | In the new view | What to know | Pictures | Lane | File |
| --- | --- | --- | --- | --- | --- |
| Pre-Flight | not opened here | A teacher's screen; students never see it. The tick for fill-in notes is there. The preview's walk does not open it |  | none | `src/components/teacher/LessonPreflightModal.jsx` |
| Start | yes | Home, the list and the assignment page | [laptop](elements/start.jpg) · [phone](elements/phone-start.jpg) | screens | `src/components/student/next/StudentNextHome.jsx` |
| Sections and question numbers | yes |  | [laptop](elements/sections.jpg) · [phone](elements/phone-sections.jpg) | question frame | `src/app/student/next/StudentQuestionFrame.jsx` |
| Typed answer | yes |  | [laptop](elements/typed.jpg) · [phone](elements/phone-typed.jpg) | question frame | `src/components/question/RichQuestionRuntime.jsx` |
| Pick one | yes |  | [laptop](elements/one-choice.jpg) · [phone](elements/phone-one-choice.jpg) | question frame | `src/components/question/RichQuestionRuntime.jsx` |
| Pick two | yes |  | [laptop](elements/select-two.jpg) · [phone](elements/phone-select-two.jpg) | question frame | `src/tools/responseFormats` |
| Drop-down | yes |  | [laptop](elements/drop-down.jpg) · [phone](elements/phone-drop-down.jpg) | question frame | `src/tools/responseFormats` |
| Tiles in boxes | yes |  | [laptop](elements/tiles.jpg) · [phone](elements/phone-tiles.jpg) | question frame | `src/tools/responseFormats` |
| Match table | yes |  | [laptop](elements/table.jpg) · [phone](elements/phone-table.jpg) | question frame | `src/tools/responseFormats` |
| Graph a line | yes |  | [laptop](elements/graph-a-line.jpg) · [phone](elements/phone-graph-a-line.jpg) | question frame | `src/tools/graphing2` |
| Step by step (Step Algebra) | **broken**, small | It works, but can open scrolled so its top row (Target, Simplify, Start over) is under the bar. Not every time | [laptop](elements/step-algebra.jpg) · [phone](elements/phone-step-algebra.jpg) | question frame | `src/StepByStepAlgebraCore.jsx` |
| Balance board | yes | The same scroll can happen | [laptop](elements/balance-board.jpg) · [phone](elements/phone-balance-board.jpg) | question frame | `src/StepByStepAlgebraCore.jsx` |
| One question in several steps | yes | The third step's name is cut off by Open Work View | [laptop](elements/in-steps.jpg) · [phone](elements/phone-in-steps.jpg) | question frame | `src/platform/workflow/WorkflowRunner.jsx` |
| Drawn work as an answer | not built | Only the Scratchpad can be drawn on, and it is not an answer |  | none yet | none |
| Calculator | **broken**, small | It opens over the work and the tools on a laptop. It can be dragged. On a phone it fills the screen, which works | [laptop](elements/calculator.jpg) · [phone](elements/phone-calculator.jpg) | question frame | `src/components/assessment/GraphingCalculatorPanel.jsx`, `src/components/CalculatorPanel.jsx` |
| No calculator allowed | yes | The button turns red | [laptop](elements/no-calculator.jpg) · [phone](elements/phone-no-calculator.jpg) | question frame | `src/components/CalculatorPanel.jsx` |
| References | **broken**, small | It opens, but on a laptop the work is squeezed: Open Work View covers the question's title. On a phone its Close button runs past its edge | [laptop](elements/references.jpg) · [phone](elements/phone-references.jpg) | question frame | `src/components/assessment/AssignmentReferenceSheet.jsx` |
| Scratchpad | yes |  | [laptop](elements/scratchpad.jpg) · [phone](elements/phone-scratchpad.jpg) | question frame | `src/ScratchpadOverlay.jsx` |
| Work View | yes | A phone has Full screen (in Tools) instead | [laptop](elements/work-view.jpg) · [phone](elements/phone-work-view.jpg) | question frame | `src/tools/shared/RegisteredToolWorkView.jsx` |
| STAAR mode, with notepad and line reader | yes | It keeps today's STAAR screen. The task card covers the top of the work. The walk sees the notepad and line reader buttons and does not press them | [laptop](elements/staar.jpg) · [phone](elements/phone-staar.jpg) | question frame | `src/components/staar/StaarShell.jsx` |
| Hint | yes |  | [laptop](elements/hint.jpg) · [phone](elements/phone-hint.jpg) | question frame | `src/QuestionEngine.jsx` |
| Tries and "Not quite" | yes |  | [laptop](elements/not-quite.jpg) · [phone](elements/phone-not-quite.jpg) | question frame | `src/QuestionEngine.jsx` |
| Tips (step help) | yes | Behind Notes, under the notes | [laptop](elements/tips.jpg) · [phone](elements/phone-tips.jpg) | moving explanations | `src/GuidedClassworkCoach.jsx` |
| Read aloud | yes | The button was pressed; the voice was not listened to | [laptop](elements/read-aloud.jpg) · [phone](elements/phone-read-aloud.jpg) | question frame | `src/components/student/supportTools/SupportToolsTray.jsx` |
| Translation ◦ | yes | For a student with Spanish | [laptop](elements/translation.jpg) · [phone](elements/phone-translation.jpg) | question frame | `src/components/question/RichQuestionRuntime.jsx` |
| Accommodations: large text, high contrast ◦ | **broken**, small | "Warm-Up open" is cut to "Warm-Up o…", and "Assignments" is wider than its button | [laptop](elements/large-text-contrast.jpg) · [phone](elements/phone-large-text-contrast.jpg) | question frame and frame | `src/app/student/next/StudentQuestionFrame.jsx` |
| Accommodation: extra time ◦ | yes | Oakley Garza: later dates, and no pack-up line while the exit ticket is open | [laptop](elements/exit-ticket.jpg) · [phone](elements/phone-exit-ticket.jpg) | question frame | `src/app/student/studentShellViews.jsx` |
| Warm-Up and its timer | yes | Once finished, "Continue to Classwork" is cut off in the tools column on a laptop | [laptop](elements/warm-up.jpg) · [phone](elements/phone-warm-up.jpg) | question frame | `src/app/student/studentShellViews.jsx` |
| Exit ticket and its timer | yes | Opens 15 minutes after Start fresh. The pop-ups cover part of the work, most of all on a phone | [laptop](elements/exit-ticket-whole-day.jpg) · [phone](elements/phone-exit-ticket-whole-day.jpg) | question frame | `src/app/student/studentShellViews.jsx` |
| Exit ticket after it closes ◦ | yes |  | [laptop](elements/exit-ticket-closed.jpg) · [phone](elements/phone-exit-ticket-closed.jpg) | question frame | `src/app/student/assignmentWorkspaceView.jsx` |
| Late Pass and reopening | yes |  | [laptop](elements/late-pass.jpg) · [phone](elements/phone-late-pass.jpg) | screens | `src/components/student/rewards/UseLatePassDialog.jsx` |
| Recovery (second chance) ◦ | yes | The door says "Recovery ready". The second try itself was not started here | [laptop](elements/recovery.jpg) · [phone](elements/phone-recovery.jpg) | question frame | `src/components/student/SectionRecoveryPanel.jsx` |
| My answers, while work is open | yes |  | [laptop](elements/my-answers.jpg) · [phone](elements/phone-my-answers.jpg) | screens | `src/components/student/next/StudentNextAssignment.jsx` |
| My answers and solutions, after it closes | yes | "Distributing to Solve". It asks first, because seeing the solutions ends the Late Pass. The answers come from the server's own rules | [laptop](elements/closed-work-answers.jpg) · [phone](elements/phone-closed-work-answers.jpg) | preview | `src/components/student/ReviewMyWork.jsx` |
| Grades | not built in the new look | Today's Grades inside the new frame, so there are two menus | [laptop](elements/grades.jpg) · [phone](elements/phone-grades.jpg) | frame | `src/components/student/StudentGradeCenter.jsx` |
| A grade the teacher holds | yes |  | [laptop](elements/held-grade.jpg) · [phone](elements/phone-held-grade.jpg) | screens | `src/components/student/next/StudentNextAssignment.jsx` |
| Points and rewards | not built in the new look | Today's screen inside the new frame, two menus. On a phone the new bottom bar has no way to it: go to Grades, then More. Both demo students have 0 points | [laptop](elements/rewards.jpg) · [phone](elements/phone-rewards.jpg) | frame | `src/components/student/rewards/StudentRewardsCenter.jsx` |
| My Math Path | not built in the new look | Today's screen inside the new frame, two menus | [laptop](elements/my-math-path.jpg) · [phone](elements/phone-my-math-path.jpg) | frame | `src/components/student/MyMathPathApp.jsx` |
| My goal | yes | My Path → My Progress. The skills offered are the same made-up ones for every student. "Practice this skill" finds no practice here, because the made-up school has none | [laptop](elements/my-goal.jpg) · [phone](elements/phone-my-goal.jpg), [once set](elements/my-goal-set.jpg) | goal setting | `src/components/student/goals/MyGoalPanel.jsx` |
| My goal: check-ins, and the teacher's page of goals | not in the preview | Later parts of that lane's work |  | goal setting | branch `claude/lane-goal-setting-build` |
| Joining a Live Challenge ◦ | yes | Joining and waiting. The game itself needs the real server | [laptop](elements/live-challenge.jpg) · [phone](elements/phone-live-challenge.jpg) | none yet | `src/components/liveChallenge/LiveChallengeStudent.jsx` |
| Live Challenge sound ◦ | yes, not heard | The "Sound on" button is there. No round runs here, so no sound was played | [laptop](elements/live-challenge.jpg) · [phone](elements/phone-live-challenge.jpg) | Live Challenge sound | `src/platform/liveChallenge/liveChallengePlayerSound.js` |
| Spotlight (presenting) ◦ | **broken** | On a laptop the request appears above the part of the page on screen, so a student working on a question may not see it. Today's view does this too. On a phone it is in view, but the Warm-Up pop-up covers its words. Presenting itself was not tried | [laptop](elements/spotlight.jpg) · [phone](elements/phone-spotlight.jpg) | question frame or frame | `src/app/student/studentShellViews.jsx` |
| Leave a question for my teacher | yes | Inside Hint; on the exit ticket, "Ask" | [laptop](elements/ask-my-teacher.jpg) · [phone](elements/phone-ask-my-teacher.jpg) | question frame | `src/QuestionEngine.jsx` |
| Pack-up line ◦ | yes | The page opened scrolled down to Submit | [laptop](elements/pack-up.jpg) · [phone](elements/phone-pack-up.jpg) | frame | `src/app/student/studentShellViews.jsx` |
| Test Cycle ◦ | yes | The Corrections card. Taking the Test was not tried | [laptop](elements/test-cycle.jpg) · [phone](elements/phone-test-cycle.jpg) | none yet | `src/components/student/TestCycleCard.jsx` |
| Work that is not saved ◦ | yes | On a one-answer question | [laptop](elements/not-saved.jpg) · [phone](elements/phone-not-saved.jpg) | question frame | `src/platform/performance/durableActionOutbox.js` |
| Being offline | not shown here | The made-up school accepts every save, even offline |  | preview | `src/platform/persistence/workspaceDraftSync.js` |
| Logging out with unsent work ◦ | yes |  | [laptop](elements/log-out-with-unsent-work.jpg) · [phone](elements/phone-log-out-with-unsent-work.jpg) | frame | `src/components/student/StudentIdentityBar.jsx` |
| Moving example: an equation | yes | Switched on in the preview only | [laptop](elements/moving-equation.jpg) · [phone](elements/phone-moving-equation.jpg) | moving explanations | `src/platform/supports/workedExample/MovingBoard.jsx` |
| Moving example: a graph | yes | Switched on in the preview only | [laptop](elements/moving-graph.jpg) · [phone](elements/phone-moving-graph.jpg) | moving explanations | `src/platform/supports/workedExample/planeReplay.js` |
| Fill-in guided notes | yes | Switched on in the preview only. The bar says "Question 1" while the notes are open | [laptop](elements/notes.jpg) · [phone](elements/phone-notes.jpg) | moving explanations | `src/platform/notes/ClassworkNotes.jsx` |

"Preview" in the Lane column means this preview's own made-up school would need a stand-in. "None yet" means no lane I know of owns it.

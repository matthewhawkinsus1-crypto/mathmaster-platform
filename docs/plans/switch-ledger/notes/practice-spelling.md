# "Practice" on every screen, not "practise" (lane: demo district rehearsal)

Box **a**, a visible change of words with no switch. **The owner said yes on 30 December 2026** (Q700), to ship with the launch releases. He asked for it on 29 December 2026:
"change 'Practise' and 'Practising' to 'Practice' and 'Practicing' on the student screens".

**What changes:** the spelling, in 42 places in 24 files, and nothing else. "Practised" became "practiced" too: it stands on the same screens, often in the same
list, and half a change would read as a mistake. The words are on My Math Path, college and career practice, Test results and Corrections, Second chances,
and "Practice one like this". Three of the 42 are what a teacher reads on a student's own screen. One is sent by the server
(`functions/shared/weeklyPathGrade.mjs`, "Anything else you practice this week is extra."), so until both are out the browser and server spell it differently.

**What did not change:** names in the code, and two stored-looking keys (`practised`, `ready_not_practised`) no one sees.

**The four sentences a teacher or an author reads** follow in a second patch. The owner said yes to them too on 30 December 2026: "Yes to Q700".

| Where | Words now |
| --- | --- |
| Teacher, skill inspector of an exam (`AssessmentSkillInspector.jsx`) | Not practiced |
| Teacher, preview of a Test Cycle (`TestCyclePreview.jsx`) | ... one entry per weak skill, practiced on parallel questions ... |
| The same preview (`testCyclePreviewModel.js`) | Practiced on parallel questions, never the Test item itself. |
| Author of a systems question, a warning (`algebraicSystemsEngine.mjs`) | If the question should practice elimination or substitution ... |

No email, printed page, built-in question bank or page template in this repository has the British spelling. Lessons teachers wrote are in the database and were not read.

Held by `tests/platform/studentWordsPractice.test.mjs`: it reads every string of `src/` and `functions/`, and a new one is a failure unless listed.

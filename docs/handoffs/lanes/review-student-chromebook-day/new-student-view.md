# The new student view: the 23 findings again, and a first lesson watched

22 December 2026, 16:18 UTC, `main` `53cb8403`. Findings only. The build had the new view's switch on
(`RIG_NEW_STUDENT_VIEW=1`, the same definition as `newStudentView.vite.config.mjs`), over the lane's own rig: the real rules
and functions on emulators, not the harness's fakes. 1366 by 768. Nothing was scrolled, focused or resized by a script before
a picture. On this `main` the switch is off for everyone.

**What it is today:** a frame round today's screens. A rail with six places, a top bar with the screen's name, the way back
and the save status. Every screen inside it is today's code. So a finding about a screen is in both views until that screen
is replaced.

## Finding 24, new view only: the rail is open during a secure Test

**SERIOUS (before the view is shown to anyone).** SHOWN (`rig/newViewTest.mjs`, `rig/newViewTestLeave.mjs`,
`shots/new-view-test-offline.png`, `shots/new-view-left-test.png`).

- During a Test, Home, Assignments, Grades, My Path, Rewards and Tests are all there to press. Grades and My Path were
  pressed: the student left the Test at once, with no question asked. The Test stayed "in progress" with **0** integrity
  events, so the teacher is not told.
- In today's view there is no such link, and the browser's Back is held on purpose: "Your test is still open"
  (`useStudentBrowserHistory.js:123`).
- **The bar over the Test says "All work saved" while the Test says "You're offline, so this answer isn't saved yet."**
- Coming back works (Back, then Resume). Whether the answer was still there was not looked at.

**Why.** It was meant not to be there: "during a secure exam, it draws nothing: a rail is a way out of a locked test"
(`StudentFrameChrome.js:28-30`). The check is `frame.secureExam === true` (line 49), but the shell hands it the Test's **id**, a
piece of text (`useSecureExamActive`, `studentShellViews.jsx:391`), so it is never `true`. The frame's own test passes `true`,
which the shell never sends (`newStudentViewFrameRoutes.test.mjs:250`).

**Smallest fix.** One word: hand it `Boolean(secureExamActive)`, or test for any value. And one test that sends an id. Both
the rail and the false "All work saved" go with it. A build lane holds those files.

## The 23 findings

"Driven" means the same step was done again in the new view and gave the same result.

| # | Mark | In the new view |
| --- | --- | --- |
| 1 | shared code | Fixed for both by pull request 895; driven, 3 of 3 right |
| 2 | shared code | Not driven again: the server's rule and `dolCloseCopy.js` |
| 3 | shared code | Driven: the My Math Path box is empty after a refresh and after going back in |
| 4 | shared code | Driven: Next stays put while offline |
| 5 | shared code | Driven: the red notice stays beside "Answer saved" |
| 6 | shared code | Driven: focus lands on the heading "Review all parts" |
| 7 | shared code | Driven: "Device reporting unavailable (callable-internal)" |
| 8 | shared code | Driven: the administrator's sentence |
| 9 | shared code | Driven: "You can still answer" directly above "Time is up!" |
| 10 | shared code | Driven: the unlocked answer is gone after a refresh |
| 11 | shared code | Driven: "about 60s each", and the first round's clock starts near 0:33 |
| 12 | shared code | Driven at 633 high: the pop-up covers "Show math tools" |
| 13 | shared code | Not looked at again |
| 14 | shared code | Not driven in the frame: the same Home screen |
| 15 | shared code | The sign-in page comes before either view |
| 16 | shared code | Driven: "internal" |
| 17 | shared code | Driven: "Not counted — this assignment has no gradeable questions." |
| 18 | shared code | Not measured again; the toolbar is the same |
| 19 | shared code | Not driven again: the same Test screen |
| 20 | shared code | Driven: 0 of 5 reopenings drew the line |
| 21 | shared code | Driven: "Your teacher closed the Warm-Up" when the clock did |
| 22 | shared code | Driven without the fix: 1 kept where 77 was typed, 2 of 2 |
| 23 | shared code | Driven: the question stays at 17. **The rail's own words do grow** (11.5 to 14) |

None is in today's view only.

## A first lesson, as a visiting teacher would watch it

Sign in by the link, Home, Continue, a wrong answer, a right one, the next question, then every place in the rail and Back.

**What goes well.** Sign-in to the first question is two presses. The page opens on the question with the cursor in the box. A
miss says what to look at, how many tries are left, and offers a worked example. The right answer is recorded and Enter goes
on. A half-typed fraction survives leaving by the rail and coming back. The rail always marks where the student is, and Back
goes where it should.

**What a visitor would notice**, in the order they meet it. All MINOR, new view only unless said.

| Where | What a person sees | Why it reads unfinished |
| --- | --- | --- |
| Home, and every place | **Two sets of navigation at once:** the new rail, and six coloured buttons for the same six places (`shots/new-view-home.png`) | It is the first thing on the first screen, and looks like two products |
| The same | The same place has two names: My Path and My Math Path, Rewards and My Rewards, Tests and Tests & Exams | A visitor asks which is which |
| Home | "All work saved" twice, top right and under the buttons | |
| Grades, My Path, Rewards | The name of the page two or three times: top bar, the way back, the page's own title (`shots/new-view-my-path.png`) | |
| Home, Rewards | The student's name and period in the dark bar and again in the page | |
| Top of every page | A white bar, a dark blue bar, then the page's own header: about 290 pixels before Home's first useful line | Half a Chromebook screen says who and where |
| My Path | Centred text on the left half, left-aligned labels below, and a different page width from the other places | The places do not look like one product |
| Grades | "What changed" and "Ways to raise your grade" are two boxes that touch, one title bold and one not | |
| A lesson | The top bar scrolls away as the question opens, so the way back is not on screen; the lesson's own arrow is | |
| Everywhere (both views) | "TEAMS" on the student's Grades and Rewards: "Your class is not connected to TEAMS yet." | It is one district's gradebook. A visitor from another district will not know it |
| Everywhere (both views) | Coloured emoji beside drawn icons | |

**Not walked:** the end of a lesson and its results page, an exit ticket in the frame, a Test released, a phone or tablet, and
a teacher watching the student's screen.

# The solver as a support: a five-minute page for the owner

*22 December 2026, updated after your answer (Q218). Everything is built, including the student's button. All of it is switched off, and none is on the live site. The preview does not show the button yet. One new decision is at the end.*

## What it is, and who it is for

On a question that asks a student to solve an equation, a teacher can allow a button called **"Solve it step by step"**. The student writes the equation and chooses every move; the solver refuses a wrong move and never suggests the next one. It is for students in Classwork and Independent Practice who lose their way in the steps, and it never appears on a DOL, quiz or test.

## What a student sees after each part

**Nothing yet, after all seven.** Each one makes something possible:

| Part | What it makes possible |
| --- | --- |
| 0. The district switch | One place to turn the whole thing on for a district. Off for every district |
| 1. The rules | Decides where the button may appear: which skills, which sections, never a test |
| 1b. The rules for lesson questions | The same rules, able to read the questions in your lessons |
| 2. The equation check | Reads the equation a student typed and says whether the solver can take it |
| 3a. The record | Marks an attempt as done with help |
| 3b. The record, connected | The server keeps that mark only when the district and the assignment both allow it |
| 4. The teacher's setting | One checkbox when a teacher reviews an assignment before giving it |

## What a teacher sees and sets

With the district switch on, the review screen gains a box titled **"Tools for this assignment"**, with one checkbox: **"Solve it step by step on solving questions"**. It is off until the teacher ticks it, one assignment at a time. It is locked when the assignment has no Classwork or Independent Practice.

Beside it the teacher reads the cost: attempts made with the solver still earn their points, but count less toward mastery, and in Independent Practice they do not count toward unlocking Recovery.

## What is switched off, and by which switches

- **The district switch** is off for every district. While it is off, teachers see no checkbox and students see no button.
- **The assignment checkbox** is off until a teacher ticks it.
- **The new student view** has its own switch, also off. The solver does not depend on it.

The button also has a lock of its own: the live site is built without it, so nothing a visitor does can bring it up. The district switch should stay off until that lock is opened too: before that, a teacher could tick a box that does nothing.

## What the button looks like

It sits under the answer box. Before the first move the student is told that using the solver counts as done with help, and that it checks their moves, not their equation. When they finish, they type the answer themselves.

![The solver open on a T-shirt question, on a phone](../handoffs/lanes/solver-anywhere-design/panel-phone.png)

![A finished board and its result, on a phone](../handoffs/lanes/solver-anywhere-design/result-phone.png)

*The real program in the new student view, with a made-up student and questions we placed there.*

**On which questions?** The 16 you approved, all Algebra I: 11 that print the equation or system, and 5 stories. The locker-plans question (in both reviews) and the delivery-driver question are refused.

## How an attempt with the solver is recorded and shown

- **When it counts.** From the first move, right or wrong. Opening it, looking and closing costs nothing.
- **The score does not change.** For mastery, a right answer earns three quarters of the usual credit and is not an independent success. In Independent Practice it does not count toward unlocking Recovery.
- **What is kept.** Only that the solver was used, not the steps.
- **What is shown.** The student's practice history says "Supported attempt". **No teacher screen names the solver yet;** the planned label, "Solved with the solver", is not built.

## What is not done

- **The preview does not have the button yet.** The patches are ready; three of them wait for the integrator's word, because they touch the site's build file and the student's lesson screen.
- **Find-the-mistake questions.** None is among the 16. But on a question a teacher writes, such as "Which step is wrong?", the rules cannot yet tell, and would offer the solver. You said the district switch stays off until such questions can be marked. That marking is designed, not built.
- **The first page students load.** As shipped, nothing is added. With the button in, each home page would grow by about 70 bytes. That must be brought to nothing before the button could go live.
- **The teacher's label,** "Solved with the solver", as above.
- **Work a student never submits.** If the deadline closes it for them, it is not marked as done with help. The same is true of hints today.
- **To see it, you must sign in as a student.** A teacher's preview shows neither the new view nor the button.

## Decisions

**Answered on 22 December (Q218):** the button for your preview only, and the 16 questions.

**New: when the solved board is still open, does a second try also count as done with help?**

A student solves the question with the solver, types the answer wrongly and submits. That try counts as done with help. The finished board stays open. They copy the answer correctly and submit again. Under the rule we have, "a new try starts clear", that second try counts as their own work.

*Recommended: yes, it should count as done with help while the board with their moves is still open.* The answer is on the screen in front of them. If they close the solver first, the next try starts clear, as now. Nothing needs deciding before you see the preview; it does before the district switch goes on.

---

## Appendix: for the integrator

Files and their checks: `slice-patches/restack-870b3d78/` (`ROWS.txt`), with the state of the audit and the gates on `docs/handoffs/lanes/solver-anywhere-design.md`.

Part 0 and the goal-setting work's evidence slice (E1) meet in one file, `functions/shared/districtFeatureGate.mjs`: whichever reaches main second is re-cut.

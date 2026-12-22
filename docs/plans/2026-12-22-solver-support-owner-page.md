# The solver as a support: a five-minute page for the owner

*22 December 2026. Seven parts are built and audited. All are switched off, and none is on the live site. An eighth part, the student's button, is built but parked for your word. Two decisions are at the end.*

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

The district switch should stay off until the button is in: before that, a teacher could tick a box that does nothing.

## What the parked part adds: the button

The button sits under the answer box. Before the first move the student is told that using the solver counts as done with help, and that it checks their moves, not their equation. When they finish, they type the answer themselves.

![A test page: the solver open on a question, after one move](2026-12-22-solver-support-owner-page-probe.png)

***A probe, not a finished screen:** the real program with a made-up student and a question we placed there, inside the new student view on a laptop.*

**On which questions? 16 is right; the parked button still shows it on 11.** All 16 are Algebra I. The parked button was built before two of your answers:

- **11 today:** questions that print the equation or system, such as "What value of w makes 3(w + 3) = 2(w − 8) true?"
- **5 more, because you said yes to story questions:** a triangle's perimeter and a T-shirt order (each in the regular and the Honors DOL 5 review), and a machine rental (Honors).
- **Still refused:** the locker-plans question, in both reviews, because you ruled out questions that ask students to use a graph they carry; and one delivery-driver question, because it already prints the relation, so the solver would hand over the answer.

## How an attempt with the solver is recorded and shown

- **When it counts.** From the first move, right or wrong. Opening it, looking and closing costs nothing.
- **The score does not change.** For mastery, a right answer earns three quarters of the usual credit and is not an independent success. In Independent Practice it does not count toward unlocking Recovery.
- **What is kept.** Only that the solver was used, not the steps.
- **What is shown.** The student's practice history says "Supported attempt". **No teacher screen names the solver yet;** the planned label, "Solved with the solver", is not built.

## What is not done

- **The button is parked,** and needs the work above to go from 11 questions to 16. Its look also needs finishing: the button and the equation box are still plain.
- **One line belongs to another lane.** The student's assignment screen must hand the teacher's setting to the question. Without it the button never appears.
- **Find-the-mistake questions.** None is among the 16. But on a question a teacher writes, such as "Which step is wrong?", the rules cannot yet tell, and would offer the solver. You said the district switch stays off until such questions can be marked. That marking is designed, not built.
- **The first page students load.** The solver must add nothing to it.
  - **The seven parts as they stand add nothing today:** in every file of the first load, for students and teachers, the content is the same as without them.
  - **With the button in, that takes a rework** of the rules (part 1) and the equation check (part 2). In a trial, the home pages came out 22 bytes smaller and each question screen about 2.5 KB larger.
  - The rework reopens two audited parts. It will be done, and audited again, before the button is offered.
- **The teacher's label,** as above.
- **What the test page cannot show.** It showed the solver working on a phone and a laptop, but it does not record the attempt as done with help. A separate automatic test covers that.
- **To see it, you must sign in as a student.** A teacher's preview shows neither the new view nor the button.

## Decisions for you

1. **May the button be un-parked for your preview only, with every switch still off on the live site?** *Recommended: yes.* You would see it as a student, in the preview copy.
2. **Is 16 the right set of questions?** *Recommended: yes.* It follows your answers on story questions and graphs. The one new thing is refusing the delivery-driver question. The preview can show the 11, because the button looks and works the same; it should not go live until it has the 16.

---

## Appendix: for the integrator

Audited on main `53cb8403cfd7`; full gates passed there. The same seven patches were checked on main `4d3a1e29f206`: they apply in order, and each ledger check exits 0. Files: `slice-patches/restack-d542afea/`.

| Part | Tree after it on `4d3a1e29f206` | sha256 of the patch |
| --- | --- | --- |
| 0 | `d63f639425a6ab75768f01e38662159ef6549690` | `b4df75ad7f0d8410882d650fc9b7985617051ed13f239964468535625706ba90` |
| 1 | `136687c89eb95d0996592b8fa62eff990d3c58ce` | `79315f30dea50606b5c0b32c0ba1ede3ba106465db285d1f206fa1fe6d28bfb8` |
| 2 | `3c8484916bf78945762bf36e6bb7621fede30e2d` | `97dbc976c4fb7bf8b91c681aa7818154e1bb59de273d7415d5c02905fd348e87` |
| 3a | `efe34541508275f94b0cf118ca827f90d2a35764` | `ba9a8ba81cf27ede43d25901b297ff8d74a754e7ae3dac53579b887b6de3cab7` |
| 3b | `0f1be0c01674afcc878a8dc1a23aa44a645538b0` | `f9c97b2a5e2c9fab68ce1ee3e810dfc173bcf2f0d11c2549e80d4a70c4288978` |
| 4 | `800e674d24864c8fcc9e2c45966458e8bb461610` | `7ab09a53346089de9e1c13ba8d9aae8f532a80815e0816d25fe536cb7eb4ab26` |
| 1b | `8e7147471b5203c2268ff244213df7b2f5d1d352` | `913fbaf16a385b171e5db139d3e26068c07a735ec9c793677e205248bff87e60` |

Part 0 and the goal-setting work's evidence slice (E1) meet in one file, `functions/shared/districtFeatureGate.mjs`: whichever reaches main second is re-cut.

The button's parked source (part 5, not a cut): `slice-patches/wip/new-student-view-check/SLICE-5-SOURCE.PARKED.diff`, sha256 `9ff21e7e3855c235083a0e8deaf6b841c17781232928af16e9528569145c3016`. The first-load trial is variant g in `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/after-q91-q92-design-plan.md`.

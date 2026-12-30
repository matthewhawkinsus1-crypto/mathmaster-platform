# Fewer answer choices keep the right one

**OWNER-GATED, behind a switch that is off. Not applied.** One patch, on `564ac79e69c6` (tree `544efecc0c01`). Tree after: `a3dd8169a65d`. Apply with `git apply --index`.

**The fault.** A student whose plan has reduced complexity gets a question's first two choices, whichever is right. "2+2?" with 3, 5, 4, 6 leaves 3 and 5.

**The cure, with the switch on.** They get the right choice and one other, in the author's order.

- **How the right one is told:** by a choice's id or its text, in the question's own key or a box's. A number line is told by its target, which is what marks it.
- **Before numbers are drawn:** `{{ans}}` in the key names `{{ans}}` in the choices.
- **When it cannot be told, nothing is cut.** That is: no key; a key that names no choice; more than one right choice; one choice's id that is another's text; a box with choices of its own; or a pool of versions, where the version may bring its own key.
- **A key given as a place in the list cuts nothing.** The platform never reads a key as a place (`docs/platform/RESPONSE_FORMATS_TOOL.md`), and "2" could count from 0 or from 1. With all the choices left, the right one is there.
- **Which other one is kept** follows from the choices alone: the same after a reload, and the right one comes first about half the time.
- **The record of the attempt** says "modified" only when something was cut.

No grader reads a question's choices, so no mark changes.

## Who meets it today

- **No question in the repository.** The 55 lesson files hold 1,664 questions, and none has a choice list of its own with more than two. Lessons that teachers wrote elsewhere were not looked at.
- **A plain `multipleChoice` question is not drawn at all.** The student app has no screen for that type and says "This question could not be displayed".
- **A number line whose numbers the author's template draws does meet it:** the right choice was gone for 500 of 500 students. A number line without such a template draws its five choices after the cut, so it is never cut, though its record says "modified". That stays so with the switch on, when its key is among the choices written.

## Not cut today, only counted

The plan asks for fewer choices, but choices inside a question's boxes and steps are never cut. In the same 1,664 questions:

| Where | Questions | Lists of more than two |
| --- | --- | --- |
| Answer boxes | 392 | 732 |
| Steps | 7 | 7 |

## A student part-way through when it is turned on

`part-way.mjs` compares both states for 2,000 students and three versions of four questions.

- **The first version keeps its numbers,** for every student. The two choices change at the next load.
- **A new version asked for later** can have other numbers: at worst 58 of 2,000 (3%). It happens only where a question has few possible numbers and a wrong choice is drawn on its own, because a version that reads like the last one is drawn again.
- **A pick that is saved but not submitted** stays, but its button may be gone. Attempts already marked stay as they are.
- A student with no such plan sees no change.

Turn it on between lessons if that can be chosen.

## Off means off

Two exact builds, base and patch, are byte for byte the same (`diff -r`, 744 files). So nothing is added to the first load.

**Track 17** copies this cut in `12-OWN-NUMBER-TEMPLATES`. Its copy must follow before the switch is turned on, or the server and the screen will show different choices.

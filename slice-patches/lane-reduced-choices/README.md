# Fewer answer choices keep the right one

**OWNER-GATED, behind a switch that is off. Not applied.** One patch that stands alone, on `564ac79e69c6` (tree `544efecc0c01`). Tree after: `202ab3e94079`. Apply with `git apply --index`.

**DO NOT TURN THE SWITCH ON until track 17's server module calls the shared rule** (`functions/shared/shownQuestionVersion.mjs`, its patches 01 and 12). Before that the server and the screen would hold different choices.

The switch and the rule are one new file, `functions/shared/reducedChoices.mjs`, that the screen imports. No server module loads it yet.

**The fault.** A student whose plan has reduced complexity gets a question's first two choices, whichever is right. "2+2?" with 3, 5, 4, 6 leaves 3 and 5.

**The cure, with the switch on.** They get the right choice and one other, in the author's order.

- **How the right one is told:** by any name a choice goes by (id, value, label, text), in the question's own key or a box's. A number line is told by its target, which is what marks it.
- **Before numbers are drawn:** `{{ans}}` in the key names `{{ans}}` in the choices.
- **When it cannot be told, nothing is cut.** That is: no key; a key that names no choice; more than one right choice; a key that is one choice's name and also another's; choices marked right or wrong themselves; a box with choices of its own; or a pool of versions, where the version may bring its own key.
- **A key given as a place in the list cuts nothing.** The platform never reads a key as a place (`docs/platform/RESPONSE_FORMATS_TOOL.md`), and "2" could count from 0 or from 1. With all the choices left, the right one is there.
- **Which other one is kept** follows from the choices alone: the same after a reload, and the right one comes first about half the time.
- **The record of the attempt** says "modified" only when something was cut.

On 300,000 made-up questions the rule cut 109,153 and lost the right choice in none. The first cut lost it where a choice has two names; the audit found that.

No grader reads a question's choices. What changes is that the student can now pick the right one: see `number-line-off-and-on.png`, the same number line on the sealed rig. Off, the target is 2 and the choices are −3 and −8. On, the student picks 2 and is marked correct.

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

Two exact builds, base and patch, are byte for byte the same (`diff -r`). First-load bytes (sign-in / student Home / teacher Home), by `slice-patches/first-load-bytes/measure.mjs`:

| Build | Bytes | Against the base |
| --- | --- | --- |
| Base | 133,820 / 628,908 / 758,421 | |
| Switch off | 133,820 / 628,908 / 758,421 | 0 / 0 / 0 |
| Switch on | 133,838 / 629,493 / 759,006 | +18 / +585 / +585 |

## The join with track 17: `2-JOIN-WITH-TRACK-17.patch`

**It lands in the same step as whichever comes second,** patch 1 here or track 17's third cut. Without it one test of track 17's is red with the switch off, and four with it on.

- **Base:** `564ac79e69c6` with track 17's whole third cut (`01` to `12` and `12w`) and patch 1. Those apply cleanly in either order and give the same tree, `c0c3e2158f27`. Tree after the join: `d5df85618dce`.
- **What it does:** the server module calls the shared rule in place of its own copy, with the screen's own two lines. The module is still loaded by nothing.
- **One line of a track 17 test changes,** as that lane asked: a pool of versions keeps all four choices with the switch on. The line above it still holds the whole question equal to the screen's, and this one still names the choices.
- **Its ledger record is a mark of the whole module,** so it fits the module as `12` leaves it. With fewer of track 17's patches under it, or a later cut, that one record is written again.

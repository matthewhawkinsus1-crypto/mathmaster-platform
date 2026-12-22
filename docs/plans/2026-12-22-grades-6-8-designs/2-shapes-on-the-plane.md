# Shapes on the coordinate plane

**Update, 22 December.** The new courses lane is already building this tool for Geometry ("Shapes on the Plane", behind its own switch, off). It covers slides, flips, turns and dilations, and it is made so grade 8 can use it. So this lane builds no second tool. I have not seen it run yet.

**Decision asked:** when that tool has passed its audit, may we write grade 8 questions for 8.10C on it?

**Why.** 8.10C is a readiness standard: explain the effect of translations, reflections over an axis, and turns of 90°, 180°, 270° and 360°, as a rule. Its questions today ask for one coordinate or for the name of the move. The student never draws the image. Transformations Lab moves graphs of functions, not shapes.

## What the student sees

> **Your task.** Triangle ABC is reflected over the y-axis. Draw its image. Then pick the rule.
>
> *(A grid from −10 to 10 with triangle ABC drawn solid.)*
>
> Place the image: **[A′]** [B′] [C′]
>
> Rule: ○ (x, y) → (−x, y)  ○ (x, y) → (x, −y)  ○ (x, y) → (y, x)  ○ (x, y) → (−x, −y)

- The student puts down each corner. The sides appear when all the corners are down.
- **Keyboard:** the arrow keys move a marker one square, and Enter puts the corner there. This is how "place a point" works on the number line, so students learn one habit.
- A corner can be moved again. Undo works.
- A screen reader hears the marker's square and each corner's square, and never whether it is right.
- The image has a dashed edge and marks on its letters (A′), so nothing depends on color.

## How it is marked

The server works out where each corner belongs from the shape and the move. Every corner must be on its own square exactly, and the rule must be right. A triangle in the right place with its letters exchanged is wrong, because the letters show which move it was.

## In a Live Challenge round

A shape and a move appear, such as "reflect over the y-axis." The student places the image with the arrow keys or the trackpad. No answers are listed, and there is no typing.

## What it takes

1. **A My Math Path entry that keeps the answer on the server.** Built by the new courses lane (`GEOMETRY-A2-ISSUED-AND-STANDARDS` on its branch). It is being audited and is not on main. The browser gets the figure and the moves in words, never the answer's corners. I have read its note, not run it.
   It sits behind the `NEW_COURSES` switch, which is off. That one switch also turns on Geometry and Precalculus. So grade 8 questions can be written now, but students cannot get them until that switch is on, or grade 8 gets a switch of its own. The new courses lane says a switch for the tool alone is a small change, in about 15 files, and most of the work is proof. It would not bring in the 106 new standards, which are most of what makes the first load too large with `NEW_COURSES` on. Its size on its own has not been measured. That lane gives its own time as about two hours from a yes, after the four pieces it has queued.
2. A check with a screen reader. Nobody has done one yet. That lane says the rest works: every step by keyboard, corners by name, turns about the origin, fraction dilations, and the written rule.
3. Ten questions for 8.10C, then dilations for 8.3B and 8.3C.

**Size: medium**, because the tool itself is being built elsewhere.

## Questions for the owner

1. Write the 8.10C questions now, as drafts, while the My Math Path entry is audited? *I recommend yes: 8.10C is readiness.*
2. Should turns in grade 8 be about the origin only? *I recommend yes; that is what the standard says.*
3. Should grade 8 wait for the new courses to be turned on, or have a switch of its own? *I recommend its own switch, so 8.10C does not wait for Geometry.*

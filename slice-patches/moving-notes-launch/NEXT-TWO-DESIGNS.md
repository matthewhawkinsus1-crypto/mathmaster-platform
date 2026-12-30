# Two designs, before any code (Q729)

The first is built, off: `04-FINISH-THE-EXAMPLE.patch`, described in the README. The second is not built. Its first step, the list of every place a question's value is used, is `GRADED-NOTES-VALUE-USES.md`. The owner said yes to its choices on 30 December. The teacher settings they become are in `GRADED-NOTES-SETTINGS.md`, words only.

## 1. Finish-the-example cards

1. **What the student sees:** a worked equation as a note card, with some lines left empty. "5x + 3 = 2x − 9. Subtract ▢ from both sides. 3x + 3 = −9 …"
2. **The teacher types the equation** in Pre-Flight. No answer key to type: MathMaster works out the steps and shows them.
3. **The teacher ticks what to hide:** the amount in a move, or the new line after it. At most four blanks. The first line always shows.
4. **What it can take today:** equations such as x + 4 = 9, 2x + 4 = −8 and 5x + 3 = 2x − 9. It refused brackets, fractions, inequalities and y = 2x + 3 when I tried them. A refused equation says so and saves nothing.
5. **Never a problem on the assignment.** Pre-Flight refuses it, and it is checked again when drawn, by the check examples use now.
6. **The student types** a number, a term such as 2x, or a line such as 3x = −12. An equal way to write it counts. After two misses, Show me.
7. **Stored with the lesson:** the equation, what is hidden, and those answers. A later edit to a question cannot change the card. The student's part is kept in the same record as the words.
8. **"Who finished" counts these blanks too.** The server compares with the stored answers, so it runs no algebra.
9. **It touches no grade or mastery**, and works by keyboard and at phone size like the word cards. "Watch it" stays on word cards for now.
10. **Not in it:** graph cards, systems, lesson files, printing. **One choice:** should "Add from this lesson" also offer similar equations it makes itself? Recommended: yes, as a second step.

## 2. A grading choice: "Graded for finishing"

1. **The teacher's choice in Pre-Flight:** Not graded (as now) or Graded for finishing. Not graded stays the default.
2. **What it means:** every blank filled is full credit, half the blanks is half. Show me does not lower it. It never means "right without help".
3. **What it is worth:** all the notes together count as one ordinary question (×1) in the Classwork grade. The teacher cannot change that number at first.
4. **It cannot be turned on, or off, once any student has started the lesson.** That would move grades they already have.
5. **The server decides the credit, not the student's page.** It counts from the saved notes, as "who finished" does, and writes one small record: how many blanks of how many.
6. **That record only goes up.** A full backup or a reworded card can never take credit away. It is a new graded record, so it needs a security rule: students cannot write it.
7. **An unfinished set counts as unfinished work does today**, with the same due date, late rules, Late Pass, Practice Pass and teacher override as the rest of Classwork.
8. **It never touches mastery, My Math Path or question difficulty.** Tests must prove that.
9. **The risk is here.** Grades are added up in the browser and on the server, and go on to Google Classroom and TEAMS. 21 files use question values. Before code I list every one, and one test must show the same Classwork grade in all four places.
10. **Order:** after finish-the-example cards, so the blanks are settled first. Server first, then website. **One choice:** does a student whose plan gives them the notes already filled in get full credit? Recommended: yes, but that support does not exist yet.

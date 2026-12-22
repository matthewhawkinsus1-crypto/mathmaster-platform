# Guided notes: students fill them in while you teach

**Date:** 2026-12-22. **For:** the owner. **Status:** the owner accepted its recommendations on 22 December 2026. What is built is behind switches that ship off.
**Read from:** `main` at `d9b7ad8b57e4`. **Its partner page:** `docs/plans/2026-12-22-moving-mini-explanations-design.md`.

You asked whether a lesson could include an **interactive guided notes section**, by the teacher's choice, that **could be graded**. And should it be its own thing, or merge into Classwork?

## The short answer

1. **Merge it into Classwork, as its opening part.** Students see "Notes" first, then "Classwork questions." It is not a new section.
2. **Off unless a teacher turns it on,** lesson by lesson.
3. **Three grade choices:** not graded (the default), graded for **finishing**, and maybe later graded for **being right**.
4. **Notes never change mastery.** Copying what the teacher just said is good learning. It is not proof a student can do it alone.
5. **Finished notes stay with the student** for the rest of Classwork and Practice. They close for the DOL.
6. **Start self-paced.** Teacher-controlled reveal comes later.

## 1. What is here today

**A lesson has four sections.** Each has its own rules (`functions/shared/activityPolicies.mjs`).

| Section | Tries | Hints | How it is graded | Counts toward mastery |
|---|---|---|---|---|
| Warm-Up | 3 | Yes | Taking part, 5 points | Some (0.8) |
| **Classwork** | 3 | Yes | Being right | Some (0.9) |
| Practice | 3 | Yes | Being right, with recovery | Yes (1.0) |
| DOL | 1 | No | Being right | Most (1.25) |

Quiz, Test and Review also exist, with their own rules.

**Grading.** Each question has a value, from ×0.25 to ×20. A section's grade is the average of its questions, by value (`functions/shared/questionValue.mjs`).

**Google Classroom.** A teacher can post the whole lesson, or post Warm-Up, Classwork, Practice and DOL separately. Each post gets only its own grade. TEAMS keeps the sections apart too.

**Late work.** Classwork can be finished late until the cutoff, and a Late Pass can reopen it. Warm-Up and DOL belong to one class day, so they do not reopen that way.

**While you teach.** The live screen shows which question each student is on and how many are right. It never carries what a student typed. Walkthrough paces the class through **Classwork**.

**Importing.** A lesson file lists its sections and questions. The browser checks it in Pre-Flight, and then the teacher saves it.

### "Guided Notes" is already a name here

MathMaster already has something called Guided Notes. It is **reading only**: short tips behind the Notes button (`src/guidedNotes.js`). Pre-Flight can set them to Automatic, Authored only or Off.

They are a gift for this design. **351 of the 1,729 questions in our lesson files already have written tips, 672 in all.** Many are definitions. This one is real, from *Solving Linear Equations*, first Classwork question:

> **Equation.** An equation is a mathematical sentence that uses an equals sign to show that two expressions are equivalent.

Shorten it, take out one word, and it is a guided note.

To stop the mix-up, I would call the old ones **Tips** and give the new part the name **Notes**.

## 2. Which one should it be?

| | **1. A new section** | **2. A part of Classwork** | **3. Ungraded, attached to the teaching** |
|---|---|---|---|
| **For the student** | A fifth section to open and finish | First thing in Classwork | Something on the side |
| **Can it be graded?** | Yes, in its own column | Yes, inside the Classwork grade | No |
| **Google Classroom and TEAMS** | New post type, new column, new rules | **Works as it does today** | Nothing to send |
| **Late work and Late Pass** | New rules | **Same as Classwork** | None |
| **Live screen and Walkthrough** | Must be taught about it | **Mostly works.** They already follow Classwork. | You could not see who is keeping up |
| **Risk to real grades** | High. 78 code files name the Classwork section, and each would need a look. | Low, if notes are kept out of accuracy | None |

**My recommendation is 2.** The reasons, in order:

1. **It matches your class.** Teaching happens at the start of Classwork. Notes, then try it.
2. **Saving, late work, Classroom, TEAMS and Walkthrough already work for Classwork.**
3. **No extra column.** Nobody wants a "Notes" grade in the gradebook for every lesson.
4. **It keeps your choice open.** With "not graded" on, option 2 gives you what option 3 offers, plus a way to see who is following.

**What we give up:** you could not post Notes alone to Google Classroom, or give Notes its own category weight. If teachers ask for that later, the part can grow into a section. Going the other way would be much harder.

## 3. What a student sees

You are at the board, teaching *Solving Linear Equations*. On the Chromebook, the student opens Classwork.

**At the top:** Notes · 1 of 4. **One card fills the screen.** There are never four at once.

**Card 1. Fill in the word.** The student taps a word, then the blank.

> An ▢ uses an equals sign to show that two expressions have the same value.
> Words: *equation · expression · variable*

**Card 2. Finish the example.** The student types the missing pieces.

> 5x + 3 = 2x − 9
> 3x + 3 = −9   *Subtract* ▢ *from both sides.*
> 3x = ▢   *Subtract 3 from both sides.*
> x = ▢   *Divide both sides by 3.*

A **Watch it** button plays the same step as a moving explanation. That is the partner page's design.

**Card 3. Complete the definition.** *A solution is a value that makes the equation* ▢. (true)

**Card 4. A quick sketch.** *Plot the point where y = 2x − 3 crosses the y-axis.* The student taps the graph.

**When a blank is wrong:** a quiet "Not yet, look at the board." After two misses, **Show me** fills it in. Nobody is stuck while the class moves on.

**So every finished note is a correct note.** That matters, because students will study from it.

**After Notes:** the button says "Start Classwork." The filled-in notes now sit behind the **Notes** button, on every Classwork and Practice question in that lesson. They are not there on the DOL, a quiz or a test.

**Words stay short.** One card is one idea, 25 words or fewer, with at most four blanks.

## 4. Who sets the pace?

| | **Self-paced** | **Teacher-led reveal** |
|---|---|---|
| **How it works** | All cards are open. Students follow you, or go ahead. | You press "Next note," and the next card opens on every screen. |
| **Good for** | Absent students, late students, working at home | Keeping everyone together |
| **Trouble** | Some race ahead | If your internet drops, everyone waits |
| **What it needs** | Nothing new | A new live signal that students can read, with new security rules. Today the class's pace record is teacher-only on purpose. |

**Recommendation:** self-paced first, with the same cards on your projector. Add teacher-led later as a choice.

When teacher-led comes, three rules protect students:
- a card that has opened never closes;
- when class ends, everything opens;
- a student who was absent is never locked out.

## 5. What you see live

**First version:** today's live screen. Each student's tile already names the question they are on. A card would show as one more item, such as "Notes, 3 of 4."

**Later:** a class strip, such as "Card 2: 21 of 26 finished. 9 students missed blank 1." That tells you to stop and reteach. Counts only. The live signal keeps carrying no student answers.

**After class:** open a student's notes, exactly as they wrote them, and see where they used Show me.

## 6. What "graded" should mean

| Choice | What it means | When |
|---|---|---|
| **Not graded** (default) | You see who finished. No points. | First version |
| **Finishing** | Full credit when every blank is filled in. Half the blanks earns half. Using Show me does not lower it. | Second slice |
| **Being right** | Credit for blanks right without Show me. | Only if teachers ask |

**Why finishing, not being right?** You just said the answer out loud. A right answer shows a student was listening, which is what a completion grade is for. Grading it for being right rewards whoever copies fastest. It is hardest on students who are absent, still learning English, or slow at writing.

**How much is it worth?** All the notes together count as **one ordinary question (×1)**. If Classwork has 16 ordinary questions, notes are about 6% of it. The teacher can change that number.

**It cannot be switched on after students have started.** That would move grades they already have.

**Google Classroom and TEAMS:** nothing new. Notes are inside the Classwork grade.

**Late:** same as Classwork. A student who was absent can do them at home.

### Why notes should not touch mastery

- Mastery asks, "Can this student do it alone?" Notes are done **with** the teacher, with a word bank and a Show me button.
- The platform already treats help this way. An example a student asks for marks that try as supported, not independent.
- If notes counted, a full set could make a skill look learned. My Math Path might then move the student on too soon.
- It could hurt students, too. One bad day of copying would look like not knowing the math.

So notes stay out of mastery, My Math Path, the difficulty of a student's questions, mistake tracking, and "worth a conversation" signals. Fast right answers and pasting are normal in notes.

This has to be built and tested on purpose. Today everything in Classwork counts by default, and the "do not count toward mastery" setting covers a whole assignment, not one card.

## 7. How a teacher makes notes

**1. Turn tips into blanks (the fastest).** In Pre-Flight, choose **Add notes**. The platform lists the tips the lesson already has. Each tip has a title, so it offers to blank that word. The teacher clicks any word to blank it or put it back.

**2. Turn a worked example into notes.** Pick an example the tool can play, then tick the lines to hide. The tool knows what belongs there, so there is no answer key to type. This starts with equations.

**3. Write by hand.** Type a sentence and select a word. "Make this a blank."

**4. In a lesson file.** Notes sit inside the Classwork section. This is a **proposal**, not something the import reads today:

```json
{ "role": "classwork", "title": "Classwork",
  "notes": {
    "graded": "no",
    "cards": [
      { "kind": "sentence",
        "text": "An [[a]] uses an equals sign to show that two expressions have the same value.",
        "blanks": { "a": "equation" },
        "wordBank": ["equation", "expression", "variable"] },
      { "kind": "example", "equation": "5x + 3 = 2x - 9",
        "moves": [ { "op": "subtract", "operand": "2x", "hide": "operand" },
                   { "op": "subtract", "operand": 3, "hide": "line" },
                   { "op": "divide", "operand": 3, "hide": "line" } ] }
    ] },
  "questions": [] }
```

The `[[a]]` blanks and the `moves` list are already used elsewhere in MathMaster, so authors learn nothing new. The lesson-file guide would explain it.

**What Pre-Flight checks:** every blank has an answer. The answer is in the word bank. The example works out. The example is not one of the lesson's own questions. Cards are short enough.

**Checking uses plain rules, not AI.** Words are matched to the answer. Math goes through the graders we already have.

## 8. Printing

The platform already prints assignments, answer keys and a lesson notes PDF. Notes would add three choices:
- **Blank notes,** for paper classes and for students without a device;
- **My notes,** filled in, for a binder;
- **Teacher copy,** with the answers.

Printed notes done by hand do not come back into the platform. The teacher can mark a student finished.

## 9. Every student can use it

- **Keyboard:** pick a word and place it without a mouse. No dragging is ever required.
- **Screen reader:** a blank says "blank 1 of 3." The sentence is read whole.
- **Read aloud, Translate, large text, high contrast, extra time:** the supports a student already has should apply here too.
- **Spanish:** the platform's own words can be translated. A teacher's own sentence may need the teacher's own Spanish.
- **Fewer blanks:** a student's plan can start some blanks filled in, and finishing the rest is full credit.
- **A copy of the notes:** many plans ask for this. The student gets the filled-in version from the start and full completion credit. The support list has no "copy of notes" today, so it would be added.
- **Sketches:** a graph card always has a typed way to answer.

## 10. What is saved, and for how long

| Saved | Where | How long |
|---|---|---|
| The cards and answers | With the lesson. Answers are kept the way the lesson's other answer keys are. | As long as the lesson |
| What the student filled in, and any Show me | With that student's other answers for that lesson | The same as those answers. Deleted with them when a student is deleted. |
| Which card the student is on, live | The live signal. It is wiped when they leave. | Minutes |

**No new place for student data** in the first slices. Nothing goes to an AI provider. Keystrokes are not kept.

## 11. What not to build first

1. **Freehand drawing or handwriting that gets graded.** We cannot check it fairly.
2. **Teacher-led reveal.** It needs new live rules. Learn from self-paced first.
3. **Grading for being right.**
4. **A separate Notes section or gradebook column.**
5. **Typed sentences graded by the computer.** Use word banks.
6. **Class chat, shared notes or group notes.**
7. **Points, badges or races on notes.** They reward speed.
8. **Automatic notes for old lessons.** Offer it, and let the teacher choose.

## 12. The plan

Everything sits behind one switch, off as shipped. With it off, nothing changes for anyone.

| Slice | What | Size | Done when |
|---|---|---|---|
| **0** | Rename today's "Guided Notes" to "Tips" on the screens | Small | No screen uses one name for two things |
| **1. First to ship** | Notes at the start of Classwork. Fill-in-the-word cards only, made from tips or by hand. **Not graded.** Self-paced. Kept behind the Notes button. | Medium | Tests prove no grade and no mastery number moves. The DOL never shows notes. You teach one lesson with it. |
| **2** | The **finishing** grade. "Copy of notes" and "fewer blanks" supports. | Medium | The Classwork grade is the same in MathMaster, Google Classroom and TEAMS |
| **3** | Finish-the-example cards, made from the tool's own steps. The lesson-file format. | Medium | The example works out, or it is refused |
| **4** | Printing. The class strip on the live screen. | Medium | Three printouts match the screen |
| **5** | Graph cards. Teacher-led reveal, if you still want it. | Large | New rules tested. Nobody is ever locked out. |

**Built in this order with the partner page:** short words and moving equations first. Slice 3 here uses the same step-maker.

**Dates.** Nothing starts before your yes. Nothing goes to `main` during the freeze, 5 to 8 January 2027.

## 13. Questions for you

1. **Notes as the opening part of Classwork, not a new section?** I recommend yes.
2. **Not graded unless the teacher chooses?** I recommend yes.
3. **When graded, is it for finishing, not for being right?** I recommend finishing only, to start.
4. **Is one ordinary question the right weight for all the notes together?** I recommend yes. The teacher can change it.
5. **Should Show me keep full completion credit?** I recommend yes. You would still see who used it.
6. **Notes stay out of mastery completely?** I recommend yes.
7. **Must a student finish Notes before Classwork questions open?** I recommend no. A locked door hurts absent students. Show a reminder instead.
8. **Can students open their notes during Practice?** I recommend yes. Never on a DOL, quiz or test.
9. **May we rename today's "Guided Notes" to "Tips"?** I recommend yes.
10. **Do you want teacher-led reveal soon?** I recommend waiting until you have taught a few lessons with self-paced notes.
11. **Later, should "Create from my lesson" draft notes from a teacher's own slides?** That tool uses AI on the teacher's file, before any student sees it, and it is off today. No student data would be sent. I recommend not deciding now.

## 14. What I did not check

- **Real lessons and real grades.** I read nothing from production.
- **Every one of the 78 files.** I counted the files that name Classwork. I did not judge each one.
- **What happens to a grade when notes sit beside questions** in every screen and report. Slice 2 needs a full list first: the gradebook, Classroom, TEAMS, Practice Pass, Late Pass, reduced workload and the student's own grade page.
- **Whether the live screen can say "Notes, 3 of 4"** with no change to its security rules. I read the rules but did not try it.
- **How the server would check notes.** I did not work out whether a card should be stored as a question or as something new. That is the first technical choice in slice 1.
- **How long districts must keep student answers.** I say only "the same as other answers."
- **Whether other teachers want this.** I would ask two or three before slice 2.
- **Shortened wording** in the sample cards is mine. A teacher should approve it.
- **Sizes** are rough guesses, not measured.

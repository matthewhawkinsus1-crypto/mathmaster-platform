# What a visitor sees first: the marketing judgement

Decided 22 December 2026, for the demo district planned for January. The integrator records these decisions. The owner can overrule any of them.

**How to read the labels.** **On main** means merged (read at `4d3a1e29f206`); a deploy is a separate step. **Waiting to merge** means built, in an open pull request. **Being built** means named as work on the lead page, or built with its switch off.

**What I checked.** I opened the two Algebra II lessons named below in a local preview. Everything else is from the code, the content review and the lane pages. I ran no tests. I have not seen the real demo district, because it does not exist yet.

**The rule behind every choice.** Show the thing a visitor cannot get from a worksheet or a slide. Show it on a screen that works today. Stop while they still want more.

## 1. The first ten minutes

Have two devices ready: a teacher computer, and a student device signed in as a made-up student. The real demo district starts with an empty Library and no student work. So load the lessons, and do some made-up student work, the day before.

### (a) An instructional coordinator

They ask: is it our standards, is it real mathematics, and can I see who learned it?

| Minutes | Screen | What to show | What it proves | Label |
|---|---|---|---|---|
| 0 to 2 | Student device, Algebra II | "3×3 Systems: Planes & Elimination", first classwork question: three coloured planes turning in space | Students see the mathematics. This is not a worksheet on a screen. | On main |
| 2 to 4 | Same lesson, next question | The same system, solved by elimination, step by step | The picture and the algebra are one lesson. The steps are the work, not only the answer. | On main |
| 4 to 6 | Teacher, Assign, the review before assigning | Every question in the lesson, before any student sees it. Say aloud which standard it teaches (A2.3B). | The teacher stays in charge of what students get. | On main; the screen does not show each question's standard (gap 5) |
| 6 to 8 | Teacher, Gradebook, View Student Work | One made-up student's steps on that lesson | A teacher can see where the thinking went wrong. | On main; needs made-up work |
| 8 to 10 | Teacher, TEKS & Mastery, Student Matrix | The class by standard. End here and ask what they would do next. | The work turns into a teaching decision. | On main; needs made-up work |

If the made-up work is not ready, do not open an empty Gradebook or Matrix. Use minutes 6 to 10 for one round of Solver Race.

### (b) A teacher

They ask: will my students do it, will it help the ones who are stuck, and how much work is it for me?

| Minutes | Screen | What to show | What it proves | Label |
|---|---|---|---|---|
| 0 to 3 | Live Challenge, Solver Race, with the visitor as a player | One short game. Play it with at least four players. | Students will want to do this, and it is real equation solving. | On main; sound is waiting to merge (#899) |
| 3 to 5 | Student device, "The Remainder and Factor Theorems" | The division table. Then Hint, then "Try a similar one", and play the example. | A stuck student gets a worked example, not the answer. | On main |
| 5 to 7 | Teacher, Library, Assign, the review | Open a lesson, look through it, assign it to one class | It is a short job, and the teacher sees everything first. | On main |
| 7 to 9 | Teacher, Live room | The visitor answers on the student device; the teacher screen shows it | The teacher knows who needs them now. | On main |
| 9 to 10 | Teacher, View Student Work | The steps the visitor just did | Grading starts from the thinking. | On main |

Do not open with a tour of menus, settings or the sign-in page. Rehearse both visits twice on the real demo district before anyone comes.

## 2. Show these, and not those yet

### The five strongest things

1. **The turning planes, then elimination.** It is understood in five seconds and leads straight into algebra. On main.
2. **Solver Race.** The visitor plays, so they feel it. It rewards correct steps. On main.
3. **Step-by-step work that the teacher can read.** The step solver on one side, View Student Work on the other. On main.
4. **A worked example that plays inside the tool.** Best seen in The Remainder and Factor Theorems. On main.
5. **Mastery by standard, for a whole class.** Each lesson question carries its standard, so the work sorts itself in the Student Matrix. This is the coordinator's reason to call back. On main; needs made-up work.

### The five things not to show yet

1. **The new student view, moving explanations and fill-in notes.** Being built, switched off, not fully checked. A half-finished screen costs more than it earns. Later, moving explanations may belong in the top five.
2. **My Math Path for grades 6 to 8, as a lead item.** On main, but the review found questions with a wrong key and right answers marked wrong. Nearly every question has the same kind of general hint. A new district can also get a session that will not start.
3. **Live Challenge question rounds from the shared bank.** On main, but the review found a 25-second round when the teacher picked 45, and serious faults in many bank questions. Show Solver Race only.
4. **The printed support evidence report.** On main and useful, but it can print blank pages. It also raises private questions about real students that need more than ten minutes.
5. **Geometry, Precalculus, Calculus and the solver support plan.** Geometry is being built and switched off. The other two courses are plans. Say "Geometry is being built" if asked. Give no date.

Also leave closed: STAAR mode as a "secure test" (it changes the layout only), family messages, AI authoring, and anything about more than one district sharing the system today.

## 3. The lesson to lead with in each course

| Course | Lead with | Why | Before a visit |
|---|---|---|---|
| Algebra II | **3×3 Systems: Planes & Elimination.** Then The Remainder and Factor Theorems. | Best first picture in the Library, then the best help for a stuck student. | Move the right option, which comes first in all four plane questions. Change the exit ticket that repeats classwork. Add one hint and one worked example. Take author notes out of the prompts. |
| Algebra I | **Solving Linear Equations** (`T1_L1_Solving_Linear_Equations.json`) | Every visitor knows this topic. It has a worked example that plays, hints on 35 of 37 questions, and no serious finding in the review. It leads naturally into Solver Race. | Start at classwork question 3, where the steps are. Question 1 is plain answer boxes. |
| Grade 8 | No lesson exists. Show **relation mapping (8.5G)** in My Math Path. | A real tool, and no finding for it in the review. | Rehearse the exact skill. Do not start a general session. |
| Grade 7 | No lesson exists. Show **function investigation (7.4A)** in My Math Path. | Proportional relationships are the heart of grade 7. I found no serious finding for it. | Rehearse. Avoid the inequality questions (7.10B, 7.11A): both have serious findings. |
| Grade 6 | No lesson exists. Show **the number line (6.9B)** in My Math Path. | The clearest picture grade 6 has today. I found no serious finding for it. | Rehearse. Avoid ratio questions (6.4) until they are repaired. |
| Geometry | Nothing yet. First, when ready: **Shapes on the plane.** | It moves, and it looks like geometry at once. | Being built, switched off. |
| Precalculus, Calculus | Nothing. | Plans only. | Do not put empty courses in the Library. |

If the 3×3 answer order is not repaired by the first visit, lead Algebra II with The Remainder and Factor Theorems and show the planes second. A sharp teacher will notice "the first one is always right".

Do not lead with the other Algebra I Module 3 lessons yet. The review found serious faults in several, the graphing systems lesson among them.

For grades 6 to 8, I did not find a simple way for a visitor to open one chosen skill. Someone must rehearse the route first. If it takes more than two clicks, leave it out and say "practice today, lessons not yet".

## 4. Gaps a buyer would notice

I found no lane **building** these. I looked at the lead page and the lane pages, so treat it as "none I found".

1. There are no lessons for grades 6 to 8, only practice. This is the largest gap.
2. The real demo district has no made-up student work, so Gradebook and Mastery open empty. Loading it is designed, not built for the real district.
3. There is no year-at-a-glance page: which lessons, in what order, for which standards.
4. My Math Path follows one district's Algebra I calendar. A visitor will ask, "What about ours?"
5. The standards are hard to see. They are stored on each lesson question, but a Library row does not show them, and I found no place in the review before assigning that shows them question by question. A coordinator will look there first.
6. Lesson titles carry module numbers and "Honors", which mean nothing to another district. Few Algebra II lessons are on-level.
7. A coordinator has no sign-in or view of their own that covers several teachers. Roles are designed only.
8. No outside curriculum specialist has reviewed the alignment. A coordinator will ask who checked it.
9. There is no one-page sheet to leave behind that says what it is, for whom, and what happens next.
10. There is no answer yet to "what does it cost, and who helps us?" This is the owner's to set.

**A must before any visit.** Some Algebra lesson files name the first real district. Remove the name before those files go into the demo Library.

## 5. Other questions decided

| Question | Decision | Reason |
|---|---|---|
| How many lessons go in the demo Library at first? | Six at most: three Algebra I and three Algebra II, all read and played through first. | Six good lessons look like a choice. Twenty similar ones look like filler. |
| Which three for Algebra I? | Solving Linear Equations, Multiple Representations of Linear Equations, and one more only if it passes the review clean. | The second is card sorts and building, so it looks different from the first. An empty third place is better than a weak lesson. |
| Which three for Algebra II? | Planes, Remainder and Factor, then Absolute Value Transformations. | The third had only one small finding. Take the district's name out of it first. |
| Course order in the Library? | Algebra I, then Algebra II. Add grades 6 to 8 only when they have lessons. | Lead with what is strong and in order. Never show an empty shelf. |
| Lesson titles? | Topic first, in plain words. No module number, version, "FINAL" or district name. | A visitor should know the lesson from its title. |
| Which teacher view does a visitor see? | Classic, until the new view's faults are repaired and it becomes the default. | The training guide's steps use Classic. Two views in one visit look unfinished. |
| Which student view? | The current one. | The new one is switched off and not fully checked. |
| First Live Challenge? | Solver Race, short, with four or more players. | The winners' stand looks empty with three. |
| Which made-up class names? | Course and period only, such as "Algebra II, Period 3". No jokes and no famous names. | It must look like a school. It must never look like a real one. |
| Which made-up student work? | A mixed class: some strong, some stuck, a few not finished. | A perfect class hides what the reports are for. |
| Is the data labelled as made up? | Yes, on the screen when the banner is built, and spoken aloud until then. | One visitor who thinks they see real students ends the visit. |
| Light or dark screen? | Light. | Projectors wash out dark screens, and the guide's pictures should match. |
| Show accommodations? | Yes, if asked: extra time and read-aloud. Do not open a report. | They are on main and matter to every campus. |
| Talk about appraisal (T-TESS)? | Only the one approved line. Nothing about ratings. | Anything more is a claim we cannot support. |
| What do we say about STAAR? | "Practice tied to the standards." Never that it predicts a score. | We have no evidence of prediction. |
| What do we say about grades 6 to 8? | "Practice today, lessons not yet." | A coordinator will find out in a minute. Say it first. |
| How does the visit end? | One question: "Which of your units would you try this with first?" | It turns a show into a plan. |

## What would change these decisions

- The Path questions for grades 6 to 8 are repaired: a grade 6 to 8 visit can open there.
- The new student view passes its checks and is switched on: use it for the student device in both visits.
- Moving explanations are switched on: Solving Linear Equations becomes the strongest second stop for a teacher.

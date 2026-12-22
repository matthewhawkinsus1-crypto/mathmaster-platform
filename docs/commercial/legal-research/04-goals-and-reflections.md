# 4. Student goals and reflections in the data agreement

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

- **Must the agreement name goals, weekly look-backs and typed words?** **Yes, name them. Confidence: high.** Texas law and both agreement forms already treat them as student data; leaving them out would only make the list wrong.
- **Who decides about typed words: the district or the teacher?** **The district. Confidence: medium-high.**
- **A risk nobody had noted:** since September 2025 Texas schools need a parent's signed consent for a "method designed to elicit information regarding an attitude, habit, trait, opinion, belief, feeling", even inside a lesson. A look-back about **math skills** is very likely outside it. A look-back about **habits, effort or feelings** may be inside it. **Keep it about the math. Confidence: medium.**

## The question

Must the district data agreement name students' learning goals, weekly reflections and typed words as data we collect? Who decides whether students may type their own words?

## The platform facts

- Goal setting is **not on this branch**: I found no goal records in `functions/shared`, so the packet's line references could not be re-checked here.
- From the design (`docs/plans/2026-12-17-student-goal-setting.md`), re-read: a student picks one math standard; a "three-tap Friday look-back asks what helped and whether to keep, raise or switch"; the plan is a menu choice or the student's own words, at most 140 characters; the habit-goal idea (Model B) was not chosen as the goal, but its habits became the **plan menu**.
- From the packet: typed words are off by default, set by the district, and deleted when the goal ends.

## The authorities

**Texas counts it as covered information.** The law protects information created by or given to an operator by a student in using the service for school [S04, VERIFIED], and its list includes

> "grades, evaluations, criminal records, medical records, health records, social security number, biometric information, disabilities" [S04, VERIFIED]

**The agreements reach everything entered.** Version 2.0 defines data as

> "student data, educational records, employee data, metadata, user content, course content, materials, and any and all data and information that the District (or any authorized end user(s)) uploads or enters through their use of the product" [S80, VERIFIED]

**The Texas parental-consent law, Educ. Code §26.009:**

> "'Psychological or psychiatric examination or test' means a method designed to elicit information regarding an attitude, habit, trait, opinion, belief, feeling, or mental disorder or a condition thought to lead to a mental disorder, regardless of the manner in which the method is presented or characterized, including a method that is presented or characterized as a survey, check-in, or screening or is embedded in an academic lesson." [S03, VERIFIED]

> "Written consent for a parent's child to participate in a district activity described by Subsection (a) must be signed by the parent and returned to the district." [S03, VERIFIED]

It binds "An employee or contractor of a school district" [S03, VERIFIED], and a contractor can include a vendor.

**A nearby section covers questionnaires, §26.0083(h):**

> "Before administering a student well-being questionnaire or health screening form to a student enrolled in prekindergarten through 12th grade, a school district must provide a copy of the questionnaire or form to the student's parent and obtain the parent's consent" [S03, VERIFIED]

**The federal survey law:**

> "No student shall be required, as part of any applicable program, to submit to a survey, analysis, or evaluation that reveals information concerning" [S37, VERIFIED]

a list that includes "mental or psychological problems of the student or the student's family" [S37, VERIFIED].

**The state software-standards law** aims at the same thing:

> "ensure software applications do not conduct mental health assessments or other assessments unrelated to educational curricula that are intended to collect information about students without direct and informed parental consent" [S04, VERIFIED]

**Profiles are allowed for school purposes only:** no profile "unless the profile is created for a school purpose" [S04, VERIFIED].

## The reasoning

**1. Naming the data.** *Rule:* the agreement's schedule must list what is collected, and its definition takes in anything a student enters. *Application:* a goal, a look-back answer and typed words are all entered by a student or worked out from the student's work. *Counter-argument:* the broad definition already covers them, so naming adds nothing. It adds two things: the district cannot say it was surprised, and our own list is true. A schedule that omits a known kind of data is a small false statement.

**2. Is a goal look-back a "psychological test"?** *Issue:* the Texas definition is very wide. It covers a method "designed to elicit information regarding" a habit, opinion or feeling, whatever it is called, even "embedded in an academic lesson". *Application:* 

- "Which standard will you work on?" and "Did you move up?" ask about math. They are not designed to draw out attitude or feeling. Outside, in my reading.
- "What helped you this week?" with choices such as "worked an example" or "asked my teacher" is about learning methods. Probably outside, but it is closer: it asks for an opinion, and a habit.
- "How do you feel about math?", "How hard did you try?", "What habit will you change?" name the exact words in the statute. **Risky.**
- A typed box can draw out anything, including family trouble or self-harm.

*Counter-argument on our side:* read literally, the definition would catch a teacher asking for an opinion about a poem, and lawmakers cannot have meant that; the heading is about psychological examinations. *Counter-argument against us:* the text says "regardless of the manner in which the method is presented". I found no court decision, attorney general opinion or agency rule that settles it. **Unsettled.** *Weighing:* it costs us nothing to stay well inside, and a mistake would put the teacher, not us, in breach. So design away from the line.

**3. Must the student answer?** The federal law speaks of a student being "required" to submit. Goals are optional in the design. Keep it so. *Application:* no grade, no lock, always "Not now".

**4. Who decides about typed words?** *For the teacher:* the teacher knows the class. *For the district:* the agreement is with the district; the consent duty is the district's; typed words from children create duties (reading them, acting on a worrying message, showing them to parents) that a teacher should not take on alone; and the FTC's advice is that districts, not teachers, should decide about data practices (S34, question 11). *Weighing:* the district decides whether the box exists; the teacher may still turn it off for a class.

**5. Parents may see it all.** A parent is entitled to "all written records of a school district concerning the parent's child" [S03, VERIFIED]. So never tell a student that goals are private. See question 5.

## Conclusion

Name all three kinds. The district switches on typed words. Keep the menu about math work, and keep it optional. **Confidence: high** on naming, **medium** on where the Texas consent line falls.

## What to write

**Exhibit B rows:**

> - **Learning goals:** the math skill a student chose, the level aimed for, start and end dates, and the plan chosen from a list.
> - **Weekly look-backs:** answers chosen from a fixed list about progress on that math skill, and an optional short note from the teacher.
> - **Student's own words about a goal** (only if the District turns this on): up to 140 characters, deleted when the goal ends.

**Special term:**

> Goal setting is optional for students and is not graded. Its questions are about progress on math skills. It does not ask about feelings, beliefs, health or family. The District decides whether students may type their own words, and tells the Provider if it wants parents' written consent first.

- *"about progress on math skills"* and *"does not ask about feelings, beliefs, health or family"*: answers both consent laws in advance. **It must be true of every menu choice.**
- *"optional ... not graded"*: answers "required".
- *"The District decides"*: puts the choice where the duty is.

**On the student's screen:** "Your teacher can see your goal. Your parent can ask to see it too." **Never** "private" or "only you".

**Family page, a new line when goals are turned on:** "If your child's teacher uses goals: the math skill your child chose to work on, and short check-ins about progress on it."

## What the platform should do, and not do

- Read every menu choice against the words "attitude, habit, trait, opinion, belief, feeling". Change "habits" wording to actions on the math ("redo two missed problems").
- Do not ask for effort, mood, confidence or motivation, and do not add a "how are you feeling" tap.
- Keep typed words off by default, controlled by the district, and deleted when the goal ends.
- Before typed words are turned on, decide with the district who reads them and what a teacher does about a worrying one.
- Do not turn goals into a score of a student's character or a prediction.

## What would change this answer

- State agency or court guidance on §26.009. (The neighbouring §26.0083(j) told the agency to revise counselling and practice guidelines by 30 June 2026. I did not look for the result.)
- A district that asks for written consent for goals: then collect it, through the district.
- Any menu choice about feelings.

## Open points

- The wording of the menus was not available on this branch, so I could not check them.
- Whether a software company is a "contractor" for §26.009 is not settled by anything I found; I assume it could be.

# Demo script: 15 minutes on the made-up school

> **DRAFT for the owner, 29 December 2026.** For whoever gives the demo.

**What it is:** the real screens over a made-up district: 3 schools, 8 teachers, 13 classes, 240 students. It runs on one computer and cannot reach any MathMaster project. Every name is invented.

## Get ready (10 minutes before)

1. The made-up school is on the branch `claude/lane-demo-school-administrator`, not on `main`. There, run `npm run demo:administrator`.
2. **Window 1, administrator:** open the address it prints.
3. **Window 2, student:** the same address, with `as=administrator` changed to `as=student&studentId=910029`. This is Devon Hale. If a worked example covers the question, press **Skip to my question**.
4. Open both within five minutes of starting. The school is built around that moment, with one class meeting for 50 minutes.
5. Turn off notices. Close every tab with real students in it.

## The script

| Time | Show | Say |
| --- | --- | --- |
| 0:00 | Window 1, **Home** | "Everything here is made up: schools, teachers, students and numbers. The screens are the real product." |
| 0:30 | **Home**, the class marked NOW | "This class is meeting. The Warm-Up is open and closes by itself." |
| 1:30 | Window 2, **Two-Step Equations on the Balance**, **Start** | "This is what a student sees. They solve 4x + 7 = 31 on a balance." |
| 2:00 | Press **−** on the left, type **7**, **Pick up − 7**, click the **left** side only | "One side only. The board tips and says the same move is missing on the right." |
| 3:00 | Click the **right** side | "Both sides, and it balances again. The student fixed it." |
| 4:00 | Window 1, **Classes**, **Tarnwick · Algebra I, Period 2**, **View Full Gradebook** | "Now the teacher, a different class." |
| 4:30 | **Assignment**: **Multi-Step Equations, Part 2** | "19 of 22 finished. Warm-up, classwork, practice and exit ticket are apart, so good classwork does not hide a missed exit ticket." |
| 6:00 | **TEKS & Mastery**, slide the table, click a student | "The same class by state standard, from work already done. No extra test. These are estimates, not STAAR results." |
| 8:00 | **Item Analysis** | "Which question did the class miss, and what was it asking? This is what a planning meeting can use." **Stop. Let them ask.** |
| 10:30 | **Weekly Path** | "A few short practice sessions a week for each student." Press nothing here |
| 11:30 | **Administration**, **Accounts & sign-in**. Search *Adeyemi*, scroll to **Teacher accounts** | "Access is given here and taken away here." |
| 12:30 | Nothing. Look at them | "Here is what is not ready": read the box below |
| 13:30 | Nothing | "What would you need to see in your first month?" Write it down |

## Say this without being asked

> "A coordinator or a district administrator does not have their own sign-in yet. There is no report by school yet. Setting up a new district is done by us, not from a screen. No one has tested it with a screen reader yet. We will tell you when each of these changes."

## If they ask

| Question | Answer |
| --- | --- |
| Do you sell student data? | "No." |
| Can other students see grades? | "They cannot open them. In a class game they see a score beside a name, and made-up names are the default." |
| Can a former teacher look back? | [OWNER: after decision 3] "No. The records move to the new teacher." |
| Is AI grading my students? | "No. If you turn it on, it helps teachers write questions." |
| Is every standard covered? | **Administration**, **Path content coverage**, **Algebra I**: read the counts on the screen, no others |
| Are you accessible? Secure? | "Here are our one-page statements. They say what is missing too." |

## Do not open

**Analytics, Demand & Complexity, CCMR Readiness** (empty). **Curriculum Pacing** (one district's calendar). **Classes & rosters** (repair tools come first). **Families, Message a family**, a **My Math Path** session, **Create a challenge** and **Build Assignment in MathMaster** (not set up in the made-up school). Do not press **Permanently delete** or **Revoke**.

**If something breaks:** open the same address again. It starts fresh in about 15 seconds. Pictures of each administrator screen are kept with the walk-through on that branch.

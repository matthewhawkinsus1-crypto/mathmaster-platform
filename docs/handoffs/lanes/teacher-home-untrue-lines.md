# Eight lines on teacher Home and nearby that never show, or are not true: design

Lane: teacher view. 24 December 2026. **Nothing is built.** Read in the code of main with the four waiting pull requests on it (#964, #925, #926, #958). Items 1, 2 and 4 and the small groups of item 3 were also seen in the test school, in Classic and in the new view. The walk's own page had not reached this lane when this was written.

**The cause of six of them (1, 3, 4, 6, 7 and part of 2):** Home and Assignments hold each student's name and class, not their grades. That is right, and it stays. No item below loads full records when a page opens.

| # | What a teacher meets | Why | Smallest honest fix | Reads added | New view |
|---|---|---|---|---|---|
| 1 | Home never says "Behind on this week's learning path" | Home already asks the server for the class's week, and gets each student's saved goal back. Then it drops the answer: the list of students and goals is filled only on Weekly Path and Grades | Use the saved goals on Home. A student who has not opened the week has none, so the class's own number of sessions is used | **None** | Same fault, same fix: "Needs you" gets the row |
| 2 | "Live classroom ready", and "Choose a class above…" after choosing one | The heading is what an empty list says. The second line stays while the read is loading or when it fails; when it works, it goes | A plain heading, and one true line for each case (below) | None | Its Home has other words, and they are true. The live room inside it is this same page |
| 3 | No academic headlines, no suggested small groups | Both need grades. The groups box then says "No repeated academic pattern is large enough", which nobody checked | **First:** say it was not checked. **Later, if wanted:** a "Check this class" button | First: none. Button: for each student, 1 plus up to 1 for each assignment they have worked on. 30 students with 40 assignments: up to 1,230 for one press | Home already says so. **Grading → To review has the grades and still shows no groups**, because the list is never built there: one word fixes it, no reads |
| 4 | Every live tile says "Establishing Baseline" | The badge says that when it was given nothing | Draw no badge when there is no profile. A student who really has too little work still gets the words | None | The live room: same fix. Not on its Home |
| 5 | "No recent session meets the productivity-review threshold" in Grading | The sessions were not read there | **Already fixed in #926**, which reads them when the fold opens. Walk it again after #926 is on main | None beyond #926 | New view only |
| 6 | A lesson card never shows its number of student records | Assignments does not hold grades | **Leave it.** The card says "progress, grades and live activity in its details", which is true, and the details read the class when asked | None | Same |
| 7 | The full audit says "Student activity status unavailable" when 7 have worked | It looks in records that page never holds | Ask the server when the audit's answer is opened. The question exists already (Edit setup uses it): yes or no, no names. If it is refused or fails, today's warning stays | One call, for administrators and repairers only. On the server: 1 read for each student in the school, plus this assignment's Test records | Same screen |
| 8 | "Practice excused" missing on a student's page | The Students page never passes the passes on; the student drawer does | Ask once, when the student's Assignments tab opens, as the Gradebook does | One call for each class opened | The new student page is the drawer, which has it |

## Three things to know

- **Item 1 speaks from Thursday.** The rule waits until half the week has gone, on purpose, and leaves out students marked absent. From Monday to Wednesday Home must say that, not "no one is behind".
- **The simplest fix for item 1 is a bad one.** Letting Home build each student's plan, as Weekly Path does, took about 50 ms for 26 students on this fast machine, 12 times in a few seconds. A Chromebook would feel it. The saved goals avoid it.
- **Item 1 works in the test school.** With the change, and the rule's day moved so that it could speak on the test school's Wednesday, Classic Home said "8 of 8 students · behind on this week's learning path", and the new Home said "Needs you (1)".

## Proposed words (item 2 and 3, box a, the owner's yes)

| Case | Today | Proposed |
|---|---|---|
| Heading | Live classroom ready | Students who may need you |
| Always | Home is using the lightweight live roster so it does not keep every student's historical grade record in memory. Open Students, Weekly Path, Grades, … | Home does not read students' grades. Open Students to see who is falling behind. |
| No class chosen | Choose a class above to include this week's learning-path completion. | This week's learning path is checked once you choose a class. |
| Loading | (the same) | Checking this week's learning path… |
| Could not be read | (the same) | This week's learning path could not be read for this class. |
| Read, Monday to Wednesday | (nothing) | This week's learning path is checked from Thursday. |
| Read, Thursday on, nobody behind | (nothing) | No one in this class is behind on this week's learning path. Students marked absent are left out. |
| Small groups on Home | No repeated academic pattern is large enough for a suggested group. | Not checked here: Home does not read students' grades. |

## First load, measured on a trial of items 1 to 4 (without the button, and with fewer of the words above)

| Page | As written | As downloaded |
|---|---|---|
| Sign-in | 0 | 0 |
| Student Home | +150 bytes | +61 bytes |
| Teacher Home | +75 bytes | +39 bytes |

**That trial is not good enough to send:** the rule is nothing added. All of the student's growth is item 1's lines in the shared app file. The patch would move Home's weekly step into the teacher-only file, with the lines it replaces. I expect that to bring both to zero or below, but it is not measured yet, and the patch does not go out until it is. Items 7 and 8 are in files that load later, so they should add nothing.

## Order

1. **One patch: items 1, 2, 4 and the small-group words of 3.** It is the first screen, and it costs no reads.
2. **Item 8, then item 7.** Small, one file or two each.
3. **The To review half of item 3.** One word, new view only.
4. **The "Check this class" button.** Only if the owner wants it: it is the one item with a real cost in reads.

Items 5 and 6 need no patch. All the rest are box (a): a teacher sees each of them, in Classic too, so each needs the owner's yes. One existing test names the exact pages that build the list (`firstLoadTeacherCode.test.mjs`); step 3 adds a page to that line and loosens nothing.

**Base:** main after #926 and #958, because both change the same files.

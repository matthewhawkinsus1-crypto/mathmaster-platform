# My Math Path, as a teacher sees it: proposal

Teacher view lane, 24 December 2026. **The owner said yes to all four parts (Q459), and it is built: [BUILT.md](BUILT.md).** What follows is the proposal as answered. Seen in the running app on main `df50a21a8` with the teacher patches, new teacher view, made-up test school: Students → a student → My Math Path. It is the same panel in Classic.

By script, for these pictures only: the week's sessions were readable, and practice counted as ready. The test school has neither.

## What is wrong

1. **The Start buttons look live and do nothing you can see.** "Start session 1 of 4" and "Start Level 1" are full-colour buttons. Pressing one is refused, and nothing is started or saved. But the sentence that says so, "Teacher view is read-only…", appears at the top of the panel, above the visible part of the page: 91 pixels above for the first weekly session, 778 for the fourth, about 2,000 for the last skill card. The teacher presses and nothing seems to happen. (`path-card-after-pressing-start.png`, `weekly-card-after-pressing-start.png`)
2. **Half of it speaks to the student.** The weekly panel and the skills map already have teacher words in most places. The Path list, the topic browser, My Progress and Practice History do not.

## What I propose

### A. Start buttons

In a teacher's read-only view, draw no Start button: weekly sessions, skill cards, "Practice this skill as…", and the skills map's "Start quick practice". One line at the top of the Path tab instead:

> Only the student can start practice. To try the questions yourself, open Path Simulator.

"Path Simulator" is a link that opens it. The left-hand menu of the new view does not name it: it is a tab inside Setup. In Classic it is in the side menu, under Explore. A link is right in both.

### B. Fixed words

| Where | Now | For a teacher |
|---|---|---|
| Path, heading | Your path | The student's path |
| Path, section | Also open to you | Also open to the student |
| Path, note | Pick any of these. They stay open even when something else needs work first. | The student can pick any of these, even when something else needs work first. |
| Path, note | Ahead of your class, and earned. | Ahead of the class, and earned. |
| Path, note | You have already shown these. A couple of questions is enough to keep them counted. | The student has already shown these. A couple of questions is enough to keep them counted. |
| Path, note | Yours already. You can practise any of them again whenever you want to. | Mastered already. The student can practise any of them again. |
| Weekly card | Do this next | Next for the student |
| Skills map | Choose any part of the wheel to practise. Your Path will suggest a focus once your class position is set. | Choose any part of the wheel to see its skills. A focus is suggested once the class position is set. |
| Skills map | Topics on your wheel | Topics on the wheel |
| Topic browser | Every skill in your course | Every skill in the course |
| My Progress | How your skills have grown, and the weeks you've hit. | How the student's skills have grown, and the weeks they met their goal. |
| My Progress | Your progress over time | Progress over time |
| My Progress | Your progress starts with your next answer. | Progress starts with the student's next answer. |
| Practice History | Every answer you have checked, newest first. | Every answer the student has checked, newest first. |

### C. The reasons on each card

About 35 sentences say why a skill is suggested: "You haven't practised this yet.", "Your class is working on this now.", "Your score on this is 58% from 6 questions." They are made in one place that the student's screen uses too.

Recommended: leave these sentences exactly as they are, and put a small label above them:

> What the student reads

It is true, it lets a teacher talk about the same words with the student, and no sentence can drift from the student's. The other way is a second, teacher version of all 35. That is more work, and every new sentence would then need two.

## Questions for the owner (Q459)

1. No Start buttons in a teacher's view of a student's path, with the one line instead? Recommended: yes.
2. The words in table B? Recommended: yes.
3. Card reasons kept in the student's words, labelled "What the student reads"? Recommended: yes.
4. Classic too? It is the same panel. Recommended: yes.

Nothing would change for a student. These screens are also the student's own, so the first load would be measured and must not grow.

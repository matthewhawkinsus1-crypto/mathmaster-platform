# Track 1, the demo: status

This lane is 1a (Demo Experience to the front; a teacher's guided first five minutes) and the track's finisher.

- **Base:** `c7d76ab2144fbb693adca84636d7f500e1953a82`, tree `eb25ffd68496`. Patches are cut on it in a separate checkout. This branch carries patch files, their README and this page; its own tree is three commits past the base and is not the line's end tree.
- **State, 29 December 2026, 22:06 UTC:** the line holds lane 1a's three patches, lane 1c's two and two that place its button, all with the audit's TAKE (the last waits for the owner, DM4). Not ready: the platform suite is running on `7fca1392eefb`; CI's browser jobs, lane 1b's patches and one whole suite on the line's end are owed. Everything else: `slice-patches/track-demo/README.md`.
- **First load on the base** (gzip bytes, `measure.mjs`): sign-in 138,273, student Home 663,040, teacher Home 789,205. Measured here; the same as published.
- **Switch:** `DEMO_FRONT`, off as shipped.

## The five minutes

1. Demo Experience is near the top of the menu, one name in both views.
2. It opens on one card with Start.
3. A class at work: one exit ticket, who has finished, right answers per question.
4. The most missed question: what it asked, the common wrong answers, who needs help.
5. The teacher answers it as a student would.
6. The teacher assigns a lesson to the class. In this browser only. (Not to picked students: MathMaster cannot do that today.)
7. The end: one student's card with the lesson waiting, which opens.

Every word, in order: `docs/handoffs/lanes/track-demo/TEACHER-FIVE-MINUTES.md`. Pictures: `docs/handoffs/lanes/track-demo/`.

## The line

| Order | Patch | Lane | sha256 | Tree after | Audit |
| --- | --- | --- | --- | --- | --- |
| 1 | `01-DEMO-TEACHER-FIVE-MINUTES.patch` | 1a | `834558a8d917` | `c9ea27e291f6` | TAKE |
| 2 | `02-VITE-SWITCH-LINE.patch` | 1a | `4263c75fc79c` | `3986a6dedc34` | TAKE |
| 3 | `03-DEMO-IN-FRONT-MENUS.patch` | 1a | `d4b7b765fba0` | `7fca1392eefb` | TAKE |
| 4 | `04-DEMO-STUDENT-FIRST-FIVE.patch` | 1c | `e05962f27af9` | `43759d59151e` | TAKE |
| 5 | `05-STUDENT-VITE-SWITCH-LINE.patch` | 1c | `6a6bfc725956` | `e4b099de3eb3` | TAKE |
| 6 | `06-STUDENT-GUIDE-IN-DEMO-EXPERIENCE.patch` | 1a | `6a803f515032` | `91dab990e601` | TAKE |
| 7 | `07-OWNER-GATED-STUDENT-GUIDE-ON-LAST-CARD.patch` (DM4) | 1a | `7516f0c95b63` | `13b3aac85276` | TAKE once DM4 is yes |

## Polish notes

| Where | What a visitor sees | Embarrassing in a demo | Who sees it | File and line | Made-up data |
| --- | --- | --- | --- | --- | --- |
| Demo Experience, classes | The largest made-up class has five students and two classes have one | yes | visitor, teacher | `src/demo/demoExperienceData.js` | the built-in demo |
| New teacher view, Demo Experience, answering a question in today's demo (not the guide) | The "Your task" bar slides over the page's top bar. Cured inside the guide only | yes | visitor, teacher | `src/App.css:853` | the built-in demo |
| The guide, step 3, and today's demo | A system of equations is headed "Literal Equations". Cured on track 3's line (row 59, file 0038) | yes | visitor, teacher, student | `src/LiteralGrader.jsx:46` | the built-in demo |

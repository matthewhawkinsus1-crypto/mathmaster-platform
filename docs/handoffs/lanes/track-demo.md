# Track 1, the demo: status

This lane is 1a (Demo Experience to the front; a teacher's guided first five minutes) and the track's finisher.

- **Base:** `c7d76ab2144fbb693adca84636d7f500e1953a82`, tree `eb25ffd68496`. Patches are cut on it in a separate checkout. This branch carries patch files, their README and this page; its own tree is three commits past the base and is not the line's end tree.
- **State, 30 December 2026, two lines.** (1) On the old base `c7d76ab2144f`: all 18, end `6f754c38ba3a`, every check green, every audit TAKE; row 79. (2) **On the launch line: cut, in `slice-patches/track-demo-on-launch-line/`.** On its trial 02 to 45 (tree `6b749e4c8a91`) the end is `65ccb558d583`; on its first step alone (tree `eb7a89040faf`) `bdfa8dcedba4`. Eleven files are the same bytes, seven are new. Whole suite, five browser jobs, both walks and the plain checks green; both audits TAKE. On the line grown to 52 (tree `1d456c1f318e`) the same files end at `94aef0d0a377`: ledger, near tests, first load and both walks green there, not the whole suite. Later: the student guide should show the new Grades view once students have it (lane 1c).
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
| 1 | `01-DEMO-TEACHER-FIVE-MINUTES.patch` | 1a | `a5145971263d` | `0329dd3498ad` | TAKE |
| 2 | `02-VITE-SWITCH-LINE.patch` | 1a | `4263c75fc79c` | `85612c44e72f` | TAKE |
| 3 | `03-DEMO-IN-FRONT-MENUS.patch` | 1a | `5bfe5f9542a2` | `3e74f0161214` | TAKE |
| 4 | `04-DEMO-STUDENT-FIRST-FIVE.patch` | 1c | `11906abdc779` | `f069e23b7554` | TAKE |
| 5 | `05-STUDENT-VITE-SWITCH-LINE.patch` | 1c | `6a6bfc725956` | `1298f8891019` | TAKE |
| 6 | `06-STUDENT-GUIDE-IN-DEMO-EXPERIENCE.patch` | 1a | `7451648cb0b8` | `3faf8d2f65ec` | TAKE |
| 7 | `07-SCHOOL-MADE-UP-SCHOOL.patch` | 1b | `b2677f2ea042` | `29d714b0b23b` | confirmed (audit two) |
| 8 | `08-SCHOOL-NAMES-SIZES-SPREAD.patch` | 1b | `caf74996ecf5` | `53bce13ee02e` | confirmed (audit two) |
| 9 | `09-SCHOOL-DAILY-RECORDS.patch` | 1b | `9429fb652d24` | `7a4c6208dd58` | confirmed (audit two) |
| 10 | `10-SCHOOL-TEST-AND-CHALLENGE.patch` | 1b | `08349fa5c48a` | `d60d851ee55c` | confirmed (audit two) |
| 11 | `11-SCHOOL-KEPT-APART-PROOF.patch` | 1b | `46c2c475884c` | `87d6468d5421` | confirmed (audit two) |
| 12 | `12-SCHOOL-AUDIT-CHANGES.patch` | 1b | `5c56aed05452` | `8c4e6b6d4c8b` | confirmed (audit two) |
| 13 | `13-SCHOOL-ACTION-CENTER-WAITS.patch` | 1b | `c86e4c1a191b` | `8b2261e15258` | confirmed (audit two) |
| 14 | `14-OWNER-GATED-DM3-DEMO-EXPERIENCE-WHOLE-CLASSES.patch` | 1b | `d605d4231f3f` | `005f1af15c0e` | TAKE (audit two); DM3 yes |
| 15 | `15-OWNER-GATED-DM4-STUDENT-GUIDE-ON-LAST-CARD.patch` | 1a | `056bbebad7b4` | `2a98bc1cfdc7` | TAKE; DM4 yes |
| 16 | `16-SIGN-IN-NAMES-FROM-THE-DEMO.patch` | 1c | `a4b43298af73` | `662a74952250` | TAKE |
| 17 | `17-NO-TWO-CLASSES-ALIKE.patch` | 1b | `42034330f789` | `8a9d7f814ae1` | TAKE, on condition |
| 18 | `18-FOUND-BY-EVERY-SERVER.patch` | 1b | `c316699f9e5d` | `6f754c38ba3a` | TAKE, on condition |

## Polish notes

| Where | What a visitor sees | Embarrassing in a demo | Who sees it | File and line | Made-up data |
| --- | --- | --- | --- | --- | --- |
| Demo Experience, classes | The largest made-up class has five students and two classes have one | yes | visitor, teacher | `src/demo/demoExperienceData.js` | the built-in demo |
| New teacher view, Demo Experience, answering a question in today's demo (not the guide) | The "Your task" bar slides over the page's top bar. Cured inside the guide only | yes | visitor, teacher | `src/App.css:853` | the built-in demo |
| The guide, step 3, and today's demo | A system of equations is headed "Literal Equations". Cured on track 3's line (row 59, file 0038) | yes | visitor, teacher, student | `src/LiteralGrader.jsx:46` | the built-in demo |

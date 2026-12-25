# New teacher view: two small patches, OWNER-GATED

Both are cut on `1d0c8fcc1c88` (the head of #1015, tree `8ef06aa10ad9`), one commit each. Neither touches a server function, a rule, an index, a workflow or `src/App.jsx`. No switch: each changes words a teacher reads, so each waits for the owner's yes.

| File | sha256 | Tree alone on `1d0c8fcc1c88` | On the fourth set (`1b5c06bf98b3`) |
| --- | --- | --- | --- |
| `NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS.patch` (polish rows N105, and 708's second half) | `a614ab5c6c13a9b351487b2d9b6bceaa335684b537f90e947fd7935e766ee059` | `f8c362dd8427fa9079aea9c96fd0a0d495a42a5b` | `63ecd0d374d87d80e0c571a3941f2bfd30bc126e` |
| `QUESTIONS-KEPT-CLOSED-IN-CLASS.patch` (polish row N92) | `20909417ab59f3eba07f3911760479c7b647e72c9708e62ea04fc679dfc41b7d` | `a5bb0068b332645bf41286817c43514db1f13140` | after the first: `72a79ae13a942feb6fc9f7a3c5c7fb6f229bab1d` |

**On #1015's newer head `07714767a9ef`** (tree `8ef84cfa0259`, two test files moved) both apply as they are: first `912d626624f4…`, second `a7bc6c410024…`, both `9251ca071326…`. Set D (`../set-d-third/`) there: `cee80b2201c9…`.

Pictures, 1366 by 768, in the repository's made-up test school with the reads refused by the harness: `pictures/`.

## The questions for the owner

1. **When a teacher's class list could not be read, may Home say so?** Today it says "No classes yet. … Only an administrator can create one." to a teacher who has classes. New: "**Your classes could not be read.** This does not mean that you have none. Try again. If it keeps happening, tell your administrator." and a button, "Try again". Recommended: yes.
2. **While the grades are not read, may Students say so, and give nobody a level?** Today every student reads "Establishing Baseline" ("Not enough work yet" once the fourth set lands). New, one line above the list and on a student's own page: "Grades have not been read yet. Mastery and Math Path show when they are." with a dash in both columns. Recommended: yes.
3. **During class, may the line about students' questions say why they are closed?** Today: "Questions from students 2 shown here when no class is in session and the room tiles are off". New: "Questions from students 2 shown here after class, not while a class can see this screen" In both teacher views. When they are closed does not change. Recommended: yes.

## Limits

- A teacher whose class list was refused and whose classes have no students yet still reads "No classes yet", with the line that says to reload the page. Home tells the two apart by a student who is in a class, or by the browser being offline, so nothing more is read.
- The empty-states lane's `NOT-READ-IS-NOT-NONE` changes `NewTeacherHome.jsx` too, in other places.

## What ran

| What | First patch | Second patch |
| --- | --- | --- |
| Own tests, each new check seen red without its change | 7 of 7; 10 changes taken out, 10 red | 5 of 5; red with the old words |
| Switch ledger from the base; from the fourth set, both | 0; 0 | 0; 0 |
| First load, by content | +0, +0, +0 bytes (sign-in, student Home, teacher Home) | +0, +0, +0 bytes. The first wording was 7 bytes more on teacher Home, so it was changed |
| CI's own journeys of the new teacher view (`newTeacherViewParityJourneys.mjs`, in job `teacher-new-view`), sealed, 1366 by 768 and 390 by 844, light and dark | 140 passed, 0 findings, with both patches on the fourth set; two of the journeys are new, `unreadClasses` and `unreadGrades` | in the same run, with its first wording; the new wording was opened alone in To review, in class, at both sizes: one line, no sideways scroll |
| Near platform tests, on `1d0c8fcc1c88` (files named `integration…` or `emulator…` left out by the lane's own guard: 5) | 3,066 of 3,066, 287 files | 2,729 of 2,729, 259 files |

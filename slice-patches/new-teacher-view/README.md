# New teacher view: two small patches, OWNER-GATED

Both are on main `f92c3c2183ee` (tree `ad62c9cc72ec`), one commit each, and go **after the fourth set** (`25d7b23ae8eb`), where they apply unchanged. Neither touches a server function, a rule, an index, a workflow or `src/App.jsx`. No switch: each changes words a teacher reads, so each waits for the owner's yes.

| File | sha256 | Tree alone on main | Tree alone on the fourth set |
| --- | --- | --- | --- |
| `NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS.patch` (polish rows N105, and 708's second half) | `3a112228179f1670ce19381c762327292819fdeaf4639fddbce86d127944035d` | `9d5716546ba7d0cd3d6f8b8d58da65c55b193f3b` | `9da4a9700cab25fc75ac09b05e95f86b28d55e82` |
| `QUESTIONS-KEPT-CLOSED-IN-CLASS.patch` (polish row N92) | `20909417ab59f3eba07f3911760479c7b647e72c9708e62ea04fc679dfc41b7d`, unchanged | `8bba06891ec33fce398c2105d406e91c3ef50171` | `6a513e7aa7fc4670d05ba033fb470228343a14d8` |

With the co-teacher patch under them, all three on the fourth set: `a69c9255641c8e2d86cbf924e4e54558444a7705`, ledger 0 in one step.

**The first patch is a new form** (before: `a614ab5c6c13`). Audit one said NOT YET, rightly: offline, "Try again" loaded the page again and lost it. Now, offline, there is no button and no administrator to tell; the button comes with the connection. Also mended: when the connection came back, Home could say "No classes yet" again.

**If the settings guard lands first** (the empty-states lane's `SETTINGS-NOT-SAVED-OVER`, `4cebbb979b4f`), take the form in `after-the-settings-guard/`: sha256 `6e7f302cd7e2738bb56d85627d46fe9a98ce3e8e12bc449c7b7d7a0f6df36b8c`, tree `1a304402d2b1115aa702a7dd622c2a168ed4db60` on the fourth set and the guard (`6d46f35f64ab`). The app code is the same; both sides' lines are kept, and the journeys use that lane's way of refusing a read. With the co-teacher patch and the questions patch on top, both unchanged: `42ec45cb3320`, ledger 0 in one step, 194 of 194 of the tests nearest to the join. The rest of that lane's set may ask for one more cut.

**The fourth set's end tree is now `a03ea60b50c3`** (one browser check moved). There, each alone: the first patch `ab1f885b5323`, the second `a322bbb6417d`, the co-teacher patch `3e802e2ff9db`.

Pictures, 1366 by 768, in the repository's made-up test school with the reads refused by the harness: `pictures/`.

**Audit one: TAKE on the owner's yes, both** (16:04 UTC, 26 December), on the fourth set `a03ea60b50c3`: `ab1f885b5323`, `a322bbb6417d`.

## The questions for the owner

1. **When a teacher's class list could not be read, may Home say so?** Today it says "No classes yet. … Only an administrator can create one." to a teacher who has classes. New: "**Your classes could not be read.** This does not mean that you have none. Try again. If it keeps happening, tell your administrator." and a button, "Try again". Offline, in place of those two sentences and the button: "This computer is offline. When the connection is back, a button here reads them again." Recommended: yes.
2. **While the grades are not read, may Students say so, and give nobody a level?** Today every student reads "Establishing Baseline" ("Not enough work yet" once the fourth set lands). New, one line above the list and on a student's own page: "Grades have not been read yet. Mastery and Math Path show when they are." with a dash in both columns. Recommended: yes.
3. **During class, may the line about students' questions say why they are closed?** Today: "Questions from students 2 shown here when no class is in session and the room tiles are off". New: "Questions from students 2 shown here after class, not while a class can see this screen" In both teacher views. When they are closed does not change. Recommended: yes.

## Limits

- A teacher whose class list was refused and whose classes have no students yet still reads "No classes yet", with the line that says to reload the page. Home tells the two apart by a student who is in a class, or by the browser being offline, so nothing more is read.
- The empty-states lane's `NOT-READ-IS-NOT-NONE` changes `NewTeacherHome.jsx` too, in other places.

## What ran

| What | Result |
| --- | --- |
| Each new check | red with its change taken out |
| Near platform tests, all three patches together on the fourth set's tree | 4,310 of 4,310 in 403 files |
| First load there, all three | 0, -92, -81 bytes (sign-in, student Home, teacher Home); these two patches add 0, the rest is the co-teacher patch |
| Switch ledger | 0 for each alone and for all in one step, on main and on the fourth set |
| CI jobs `polish-screens` and `teacher-new-view`, on `07714767a9ef` | 2 asked, 2 ran, 2 passed, with the first patch's form before this one |
| The new teacher view's journeys, an earlier joined form, on the empty-states lane's whole set | 155 passed, 1 finding: `reviewUnread`, that lane's own journey, timed out in one of its four runs (390 wide, dark) while the unit tests ran beside it. The other three passed. Not run again; it is owed when both are cut again. The offline step passed in all four |
| Not run | any browser job on the new main: held until the owner answers, by the lanes lead's order |

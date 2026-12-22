# Assignment making and the Library: patches for audit

**Every patch here changes what a teacher sees today, so each needs the owner's own yes before it merges** (box (a) in the switch ledger; there is no switch). None touches a server function, a rule or an index. Each stands alone on its base; apply with `git am`.

| Patch | Walk row | What a teacher sees change | Kind |
| --- | --- | --- | --- |
| `ASSIGNMENT-MENU-FITS` | 32 | An assignment's ⋮ menu opens where all sixteen actions can be seen. It ran past the window, or cut its last ones off, Delete among them. | looks |
| `ASSIGNMENT-MENU-EDIT-QUESTIONS` | 32 | The menu says "Edit Questions", not "Repair Center / Edit Questions". | **words: waits for the owner's yes** |
| `REVIEW-FIRST-BOX-QUIET` | 28 | The first box of the review is quiet grey for a lesson with no pictures, or few. It was red, or yellow. | looks |
| `REVIEW-FIRST-BOX-WORDS` | 28 | The same box no longer tells a teacher to have the AI rebuild a good practice. | **words: waits for the owner's yes** |
| `PACING-PLAIN-WORDS` | 156 | Curriculum Pacing says "Parts in the course" and "How many parts ahead students may work". | **words: waits for the owner's yes** |
| `REVIEW-TITLE-ONCE` | the lead's page, together tester | The review of a Library lesson says its title once, not twice. | a repeat removed |

| Patch | Base | sha256 | Tree it gives |
| --- | --- | --- | --- |
| `ASSIGNMENT-MENU-FITS` | `870b3d781` | `c6cbdd515e64738cc06011fd3d29970eba4f0b7ed372f882bd80061babbed3de` | `6328e111c6364c532f650da3d1600cc32aeb319b` |
| `ASSIGNMENT-MENU-EDIT-QUESTIONS` | `870b3d781` | `fe26a2397e74b08ae36c271bdcecbe950547468bbd5706c5df233367bbd17d4c` | `70a12a463f50b837cb9b40a0f8ea44cf31305498` |
| `REVIEW-FIRST-BOX-QUIET` | `870b3d781` | `f613ec960deb34dd827f8d6a02f5a8352fd572accc562464c1264e219113186a` | `f107b91c76303c59d4b3ab47567aae5661ebe623` |
| `REVIEW-FIRST-BOX-WORDS` | `870b3d781` | `c8b54a4b7a7fa7eaada4d686baee4dde948cc67235cca1e14b70d2e5667e1acd` | `b1a7d163099291b1d42315f3f00d7db1b1b42210` |
| `PACING-PLAIN-WORDS` | `870b3d781` | `8685ec75aaa61a7f6ea67e9b08750d717944ca57631753418c7ba7fe75d1e3d5` | `e2c2f2d7f305660ab2c1be3e05732902c2cf0ea5` |
| `REVIEW-TITLE-ONCE` | `b73bf72a2` | `3876bcf5b0397f2db37011980bca84d04b8512209a8943ac8ff1f2e5a4bfd913` | `1cbcd71e232b4c7b5d38ced91a3884ef9d531920` |

`870b3d781` is main (tree `64b45191617c`). `b73bf72a2` is #901's branch, as the lead asked for that file. It changes one line, in a place neither #901 nor #923 touches, and its product change also applies on main alone (its ledger record does not: #901 creates that file).

**Two pairs meet.** The two menu patches, and the two first-box patches, change different lines of one product file and merge there without a conflict. Each pair adds the same new ledger record, so the second of a pair conflicts in that record only: keep every entry.

## For the audit to weigh

- **`REVIEW-FIRST-BOX-QUIET` also changes yellow to grey** for a lesson with a few pictures, such as Solving Linear Equations (2 of 37). Red alone made grey, a lesson with none would have looked better than a lesson with some. Notes from the import stay yellow.
- **`PACING-PLAIN-WORDS` goes past the three phrases on the owner's list**, because the page says "window" and "provisional" in six other places. It also adds one sentence: with a calendar in use, "The two numbers above count only when no calendar is in use." That was already so, for any class whose course has a calendar, during the school year; a test holds it for Algebra I.
- **`ASSIGNMENT-MENU-EDIT-QUESTIONS` leaves two old mentions** in `src/AssignmentLibrary.jsx`, which is held with row 43. Both are messages set as the page is left, or when it cannot be.
- **The menu can open beside its button**, over the lesson's own title line, when all of it fits neither above nor below.

## The checks

**In progress, not ready for audit:** the full platform run on all six together has not finished.

## First load, by content

Measured with `compare.mjs`, both builds with the same commit and time, file names held still. For all six patches: sign-in, student Home and teacher Home **0 bytes, no file changed**.

## The pictures, before and after

Demo school data on main's screens, today's teacher view, light, 1366 by 768, development server.

Still to be taken.

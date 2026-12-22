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
| `ASSIGNMENT-MENU-EDIT-QUESTIONS` | `3c11bfcef` | `3ce80a651a91482a155e9543d1adb335c4567b7896e751ae2bf6238d356451fd` | `f27843bec6ee76ddcd36cc0dccdf6d7e9edd3f39` |
| `ASSIGNMENT-MENU-FITS` | `3c11bfcef` | `42d764afa3c6f40baea486a38c8f22e174fc4209412e6adff3fbe8507a04c6c8` | `fe29992415779511d394c2a2bb4a9063efc2a40a` |
| `PACING-PLAIN-WORDS` | `3c11bfcef` | `d2ab7d1adc6248718561127638a1cdaccf5361409038e0fd7257b1106ba88f94` | `e7adee5dbdfe0db5e57f38beb170a811d3876965` |
| `REVIEW-FIRST-BOX-QUIET` | `3c11bfcef` | `021537b3c5cf69545828b0a600cd42ab10391fcb6469a6a0d46802bc28c1eebb` | `733eee5c2450a47e253236b36096926fea9d1d13` |
| `REVIEW-FIRST-BOX-WORDS` | `3c11bfcef` | `6d1556481c59b46941dad029228486842b702ead0959c2758bae3ba9fa3aa5d6` | `dd3912a4d9030a9445250dc908705e82778016ff` |
| `REVIEW-TITLE-ONCE` | `b73bf72a2` | `3876bcf5b0397f2db37011980bca84d04b8512209a8943ac8ff1f2e5a4bfd913` | `1cbcd71e232b4c7b5d38ced91a3884ef9d531920` |

`3c11bfcef` is main. `b73bf72a2` is #901's branch, as the lead asked for that file. It changes one line, in a place neither #901 nor #923 touches, and its product change also applies on main alone (its ledger record does not: #901 creates that file).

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

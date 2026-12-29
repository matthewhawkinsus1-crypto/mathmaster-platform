# Patches from the first day in a new district (29 December 2026)

From findings 1, 2 and 7 of [the walk](2026-12-29-first-day-in-a-new-district.md). Each patch is on its own, cut on `9c9f13f819e7` (tree `3e6118ccb1e2`), in `slice-patches/new-district-walk/`. Each also applies unchanged to `main` at `f151716d8ab1`. Nothing goes out without the owner's yes.

| Patch | Tree on `9c9f13f819e7` | Tree on `main` `f151716d8ab1` |
| --- | --- | --- |
| A. `LESSON-SAVES-WITHOUT-EMPTY-FIELDS` | `cc82c1564b7d` | `e539b9b7fe45` |
| B. `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS` | `952a367b6283` | `476e9b13eb12` |
| Both, in either order | `a7b7a00e8a04` | `04d600b5fbd7` |

## A. A lesson that passed review can be saved

**See it fail on `main`** (no database and no network needed):

1. Check out `f151716d8ab1`.
2. Copy `slice-patches/new-district-walk/A-fails-on-main.test.mjs.txt` to `tests/platform/lessonThatPassedReviewCanBeSaved.test.mjs`.
3. Run `node --test` on it. All four tests fail with "Function WriteBatch.set() called with invalid data. Unsupported field value: undefined".

By hand: as a teacher with a class, Assignments, upload `teacher-import-jsons/algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json`, choose the class, "Create & Assign".

**What changes:**

- The line of a graph question is written with only the parts the author wrote. A graph question with no question family and no line is still refused in review, in the same words.
- "Create & Assign" and "Review / Edit Setup" leave empty fields out of what they save.
- If a question still cannot be saved, the message starts with its name: "Question 3 (Practice) cannot be saved."
- "Could not create assignment" now stands in the open review until the next press. It was a notice that left by itself. This changes for every teacher.

**Could a stored lesson already hold such a line?** Not an undefined one: the browser and the server both refuse it, and neither is told to ignore it. One other shape is possible: a question corrected through the question repair travels to the server, and on the way undefined becomes `null`, so a stored line could read "slope null, intercept null". No student is harmed by that: a question family writes its own line over the stored one for each student. This is from the code; no stored lesson was read.

**Seen in a browser**, on both patches together with the database rules on: Lessons 1 and 4 were created for a class. The Honors files were checked by the test only. The review's failure message was still there after 12 seconds on a desktop, a Chromebook and a phone.

## B. "Open Administration" on the classic Home

Only someone who has Administration is offered the button. The new teacher view already did this. Seen in a browser: a teacher with no class reads whom to ask, and has no button.

## C. A student ID with a letter: a proposal, nothing cut

**What happens now.** Three boxes throw away everything but digits as you type, without a word:

| Box | "S-1042" becomes | What goes wrong |
| --- | --- | --- |
| Create student account | `1042` | The account's MathMaster ID, for good. The student cannot sign in with the ID they know |
| Edit district ID (Student Access and Grade Export) | `1042` | The number grade exports use |
| Grade Export, "Save ID" | `1042` | The same |

The server accepts digits only for a new account, and says so. The box hides that answer. The sign-in page's example, "e.g. S1042", shows an ID nobody can be given today.

**Proposed:**

1. The three boxes keep what was typed. Spaces at the ends are ignored.
2. If it is not 1 to 20 digits, a line under the box says: "A student ID is digits only. "S-1042" has other characters. Check the number with the district." The button stays off, and nothing is sent.
3. The sign-in page's example becomes a number, "e.g. 1500123", in both places. Older accounts whose ID has letters still sign in: only the example changes.

**Not proposed:** accounts with letters in the ID. A district whose IDs have letters would need that, but the server, the district ID rules and the export files all expect digits. That is the owner's decision.

**How it sits with the support-records lane.** Its two series change `LoginScreen.jsx` and `SignInAccess.jsx`, and its browser journey finds the ID box by the words "e.g. S1042". So parts 1 and 2 can be cut on their own, and part 3 is best cut after its first series, with that journey changed in the same patch.

## Checks

**First load, gzip bytes** (the build stamp held fixed):

| | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| `9c9f13f819e7` | 137,753 | 667,385 | 788,034 |
| With A | +1 | +14 | +25 |
| With B | −1 | −21 | −28 |

Neither patch changes code that a student or the sign-in page loads: those few bytes are file names that changed.

- Switch ledger: every hunk has a box (all are fixes), after each patch. Lint: no errors.
- The Honors review journey in the browser is green on three devices, with the new check that the failure stays.
- **The full platform run on the first cut of A with B found one failure.** `assignmentExistingSetupEditor` holds that "Review / Edit Setup" writes the whole reviewed patch, and A had changed that line. A now takes the empty fields out one step earlier and that test is unchanged. The browser walk was on the first cut; creating a lesson is the same in both.
- The full platform run on both patches (tree `a7b7a00e8a04`): 25,068 tests, 25,066 pass, 0 fail, 2 skipped.

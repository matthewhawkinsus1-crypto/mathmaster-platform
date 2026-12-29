# Patches from the first day in a new district (29 December 2026)

From findings 1, 2 and 7 of [the walk](2026-12-29-first-day-in-a-new-district.md). Each patch is on its own, cut on `9c9f13f819e7` (tree `3e6118ccb1e2`), in `slice-patches/new-district-walk/`. Each also applies unchanged to `main` at `f151716d8ab1`. Nothing goes out without the owner's yes.

| Patch | Tree on `9c9f13f819e7` | Tree on `main` `f151716d8ab1` |
| --- | --- | --- |
| A. `LESSON-SAVES-WITHOUT-EMPTY-FIELDS` | `eb7748b326e7` | `be8b6d9f51f2` |
| B. `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS` | `952a367b6283` | `476e9b13eb12` |
| C. `STUDENT-ID-KEEPS-WHAT-WAS-TYPED` | `31290373edf8` | `1137b6166a94` |
| D. `REVIEW-SAYS-IT-PLAINLY`, on top of A | `b0cceca1abf2` | |
| All four | `b00ae3c3b36a` | |
| A, B and C | `72ad6874d83a` | `40021f54ab7b` |

On the newer `main`, `5196b9014aee`: A alone `a6992a7e5486`, C alone `f379005914f5`, A, B and C `548432fc75af`, A with D `5e3c4df70edc`, all four `2ed105ecd41c`. The owner said yes to the words of A (Q682) and C (Q681) on 29 December.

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

**The words, exactly** (Q682). In a red box at the foot of the open review, until the next press:

> **Could not create assignment**
> Question 3 (Practice) cannot be saved: part of it is written in a way MathMaster cannot store. Replace that question, then create again.
> Nothing was created. Your review is still open with every choice kept, so you can fix this and create again.

Two cases the owner's sentence does not cover:

- "Review / Edit Setup" says "then **save** again", because nothing is created there. Its title is "Nothing was saved", as before.
- If the fault is not in a question: "This assignment cannot be saved: part of it is written in a way MathMaster cannot store."

Where in the question the fault is (for example "question.table.rows[0]") goes to the browser's console only. For a fault outside a question nothing is written there, because a stored assignment has keys that are students' IDs.

A list inside a list in an uploaded file is normally caught earlier, in review: see D. The owner said yes to these two cases and to D's words on 29 December (Q683).

**Seen in a browser**, on both patches together with the database rules on: Lessons 1 and 4 were created for a class. The Honors files were checked by the test only. The review's failure message was still there after 12 seconds on a desktop, a Chromebook and a phone.

## B. "Open Administration" on the classic Home

Only someone who has Administration is offered the button. The new teacher view already did this. Seen in a browser: a teacher with no class reads whom to ask, and has no button.

## C. A student ID with a letter: part 1 is cut, part 2 waits

**What happened.** Three boxes threw away everything but digits as you type, without a word:

| Box | "S-1042" becomes | What goes wrong |
| --- | --- | --- |
| Create student account | `1042` | The account's MathMaster ID, for good. The student cannot sign in with the ID they know |
| Edit district ID (Student Access and Grade Export) | `1042` | The number grade exports use |
| Grade Export, "Save ID" | `1042` | The same |

The server accepts digits only for a new account, and says so. The box hides that answer. The sign-in page's example, "e.g. S1042", shows an ID nobody can be given today.

**Part 1, the patch.** The three boxes keep what was typed. While it cannot be a student ID, all three show the same sentence and the button stays off:

> A district student ID is 1–20 digits, with no letters, spaces or punctuation.

It is the sentence the server already gives for a district ID. Spaces around a number are allowed, and a number longer than 20 digits is no longer cut short. The server is unchanged. Three tests held the old dropping, one of them in a browser; they now hold the new rule, each with a stricter check than before.

![](2026-12-29-first-day-in-a-new-district/9-student-id-boxes.jpg)

**Part 2, not cut:** the sign-in page's example becomes a number, "e.g. 1500123". Older accounts whose ID has letters still sign in.

**Not proposed:** accounts with letters in the ID. A district whose IDs have letters would need that, but the server, the district ID rules and the export files all expect digits. That is the owner's decision.

**How it sits with the support-records lane.** With all three patches on, its first-sign-in series applies but for one bookkeeping file, `docs/plans/switch-ledger/src/SignInAccess.jsx.json`, where both add records: keep both. No code clashes there. Part 2 waits for that series, because its browser journey finds the ID box by the words "e.g. S1042".

## D. Review says it plainly

Goes on top of A. Review said "Firestore cannot save an array directly inside another array (found at $.sections…)". It now says:

> Question 3 (Practice) cannot be saved: part of it is written in a way MathMaster cannot store. Replace that question.

What review refuses is unchanged. Three things follow from the new words:

- The fault now shows on its question, with "Repair with AI". Before, it was a general message and the question had no repair button for it.
- The copied repair request, and the request to MathMaster AI, say where the fault is, because the sentence no longer does: "A list is directly inside another list at question.table.rows[0]…". The teacher's screen does not show it. A fault outside a question gives no place at all, because a key there can be a student's ID.
- Two faults in one question are now one sentence. The Repair Center compares the places, so a repair that swaps one fault for another is still refused.

Five test files held the old words, not three. Each now holds the exact sentence.

![](2026-12-29-first-day-in-a-new-district/10-review-says-it-plainly.jpg)

## Checks

**First load, gzip bytes**, by `slice-patches/first-load-bytes/measure.mjs` on `claude/lane-after-release-set`:

| | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| `9c9f13f819e7` | 137,745 | 667,382 | 788,059 |
| With A, B, C, or all three | 0 | −1 | −1 |

Nothing is added: every file the patches change loads later than the first load. Earlier figures here (up to +25) were noise from file names; this measure takes that out, and building the base twice gives the same number.

- Switch ledger: every hunk has a box (all are fixes), after each patch. Lint: no errors.
- The Honors review journey in the browser is green on three devices, with the new check that the failure stays.
- **The full platform run on the first cut of A with B found one failure.** `assignmentExistingSetupEditor` holds that "Review / Edit Setup" writes the whole reviewed patch, and A had changed that line. A now takes the empty fields out one step earlier and that test is unchanged. The browser walk was on the first cut; creating a lesson is the same in both.
- The full platform run on both patches (tree `a7b7a00e8a04`): 25,068 tests, 25,066 pass, 0 fail, 2 skipped.
- C in a browser: Edit district ID on the fakes; Create student account and Grade Export with the real server functions and database rules. "S-1042" was kept and refused in all three; a number with spaces around it was saved without them.
- Audit eight: TAKE on A and B. All three also apply unchanged to the newer `main`, `5196b9014aee` (tree `2eedaf098b67`; C alone `f379005914f5`).
- The full platform run on all three found one failure, on the first cut of C: `studentAccountGradebookWiring` held the line that dropped the letters. It now checks that an ID that is not digits is never sent. Only that test file differs in the second cut.
- The full platform run on the second cut (tree `2b65225e700d`): 25069 tests, 25067 pass, 0 fail, 2 skipped.
- Audit eight: TAKE on the second cut of C (sha256 `e833ece274fd`), with two small points. The third cut takes both: in Create student account the sentence stands directly under the ID box, not below the button, where a phone's keyboard would hide it; and a test now fails if Grade Export's sentence is taken away (tried: it does). Seen at 1366, 820 and 390 wide.
- The full platform run on the third cut (all three, tree `f39c8617b2e1`): 25069 tests, 25067 pass, 0 fail, 2 skipped.
- Audit eight: TAKE on the third cut of C (sha256 `469040f67cf8`), in place of the second.
- The second cut of A has the owner's words, and its test now holds every lesson file in the repository (55): each passes review and is accepted by the Firestore client's own check. The Honors review journey is green again on three devices. The new sentence itself is held by a test, not seen in a browser: review catches the ordinary cases first.
- The full platform run on all three with it (tree `72ad6874d83a`): 25070 tests, 25068 pass, 0 fail, 2 skipped.
- Audit eight: TAKE on the second cut of A (sha256 `9ca9a46e6771`), in place of the first, and the place in the console may stay. It is key names and list positions; some key names inside a question are the lesson's own words, so it can show a few of them to the teacher who is saving. Nothing about a student.
- D in the real app, with the real functions and database rules: a lesson with a list inside a list in Question 1 shows the sentence on that question, and the copied request names the place. The full platform run on all four (tree `b00ae3c3b36a`): 25073 tests, 25071 pass, 0 fail, 2 skipped.
- Audit eight on D (sha256 `32aad52e748e`): nothing to change, TAKE on a clean full run. It found one step that still compares sentences only: `proveImportedCcmrClaims`. If a lesson's own question and the bank item offered for it both have a list inside a list, the item is now taken, where before it was skipped. The lesson stays blocked either way, and none of the 1,000 bank items has such a list. Left as it is.

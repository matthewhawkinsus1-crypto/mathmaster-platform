# The built-in AI changes a teacher's setting for them (teacher settings, step 6)

**Off as shipped** (`TEACHING_SETTINGS_AI`, which also needs `TEACHING_SETTINGS`). The owner's yes to build it: Q588, Q589, and the owner's words of 30 December 2026.
Steps 1 to 5 (the list, the page, the save, the record, Undo) were already built and off. This adds only the AI's part.

| Patch | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `01-ON-THE-LINES-TIP` | `926527c76380af28a7d842821367cf956c4355bc4bc9cedfc00981bc8515a955` | `ad2e1ba374aa`, and `3c48a26ae7e4`, which adds only patch files | `e0e6a530627c` | `7ac9869f1c2a` |
| `02-THE-SAME-AFTER-THE-JOINED-SET` | `d9c9dd6ae5af00b6a5e9fd67eff3b04f41d7e69e6453ced30295195c08416a9c` | `3c48a26ae7e4` with `launch-trial-other-side` 02 to 61 applied | `c6e8e9b791d1` | `36b68b01d25c` |

| `03-NAMES-IN-DOUBT-AND-THE-LOG` | `48ad734c98cb47f2038501ccb77ac090e7c6697f85b322a956b7f626075de11b` | after 01, or after 02 | either "after" above | `5883b339c1b0` on 01, `f5df25aafb74` on 02 |

Take **one of 01 and 02, then 03**. 03 is the two things audit ten found owed on 01 and 02: in doubt a word is a student's name and nothing is sent, and a test that nothing a teacher typed is logged. The added and removed lines are the same but for one: the count of server functions is 261 in the first and 262 in the second, where the joined set adds one too. **Git joins that line without a conflict and gets it wrong**, so do not merge 01 onto the joined set.

What it does, what is sent and what holds it: `docs/handoffs/lanes/teacher-settings-step-6.md`, in the patch.

## The words a teacher sees

On "How new lessons start", at the top:

- **Tell MathMaster what to change**
- What do you want to change?
- Use your own words, such as "Give my Algebra 1 classes a week for late work." MathMaster's AI shows you what would change. Nothing changes until you press the button. Do not type a student's name.
- Buttons: Show me the change. Make these changes. Change my words. Cancel.
- What would change for Period 1 and Period 2 (a table: Setting, Now, New)
- This can change grades on new lessons.
- Already that way: Days until it is due.
- Period 2 keeps its own choice for "Late work is taken for": 10 days.
- New lessons start this way. Lessons already made do not change.
- In the record: You, with MathMaster's AI (and Undo)

When it will not, or cannot tell:

- "Jamal" is the name of a student in your classes, so nothing was sent. A setting is for a whole class. Say it without that word.
- "My" is also the name of a student in your classes, so nothing was sent. If you do not mean the student, write it with a small letter.
- A setting is for a whole class, never for one student. Nothing was changed. To give a student more time, use "Give extra time".
- A student's plan is never changed from here. Nothing was changed.
- This cannot change a grade or a lesson that is already there. It only changes how new lessons start.
- None of these settings does that. You can see them all below.
- Which classes do you mean? Name them, or say "all my classes".
- What should "Late work is taken for" be? Choose a whole number from 0 to 180.
- These settings were changed somewhere else after you opened them. Nothing was saved. Here they are now.
- The AI could not answer just now. Nothing was changed. Try again in a minute, or change the settings below.
- You have asked the AI as often as one day allows. Nothing was sent. Change the settings below, or ask again tomorrow.

Pictures: `laptop-now-and-new.png`, `phone-now-and-new.png`, `phone-what-changed.png` (the made-up school; the AI's answer in them was typed by the test).

## The owner's answer

- One teacher may ask the AI up to 60 times a day: **yes, Q771**, 30 December 2026.

## Where it goes on the launch line

The second step, off: **02, then 03, as they are.** Tried on the line at `eaf8497a0`: they go on at the end of the second step (after 53f) with no clash, tree `a39f5d478297`, and 54 to 61 go on after them with no clash. Switch ledger 0 at both ends; 80 near tests at the end of the second step, 0 failed. **No re-cut is needed.**

**The three graded notes settings** (notes lane, 08 to 11) reach the AI with no more work: with those patches on too, it is offered `gradedNotesMost`, `gradedNotesUnfinished` and `gradedNotesNextLesson`, and shows Now and New for each. "Full credit when a student's plan fills in the notes" is not a setting, so the AI can never reach it.

What a real answer needs: `A-REAL-ANSWER.md`.

## Checked

- New tests: 14, and 3 over the real database. 27 planted faults, one at a time: every one turned a test red.
- On a laptop in light and a phone in dark, by keyboard: every control 44px or taller, no sideways scroll, axe finds nothing. The phone walk found "Now" and "New" pushed off the screen by the rule for wide tables; cured.
- Built with the switch off, the site is the base's, byte for byte, but for the time stamped into each build.
- Switch ledger from `9c9f13f81`: exit 0, both patches. Lint: 0.
- Tests near it: patch 01, 472 files, 4,588 of 4,589 passed. The one was a rule this broke (ask the roster module for a class's students); cured, and its file and the 792 tests nearest it then passed. Patch 02, on the joined set, after the cure: 3,140 of 3,140.
- Patch 03: 7 planted faults, all red, the audit's own among them; the tests nearest it and the document tests, 2,608 on 01 and 2,657 on 02, 0 failed; ledger and lint 0 on both; the walk in the browser and the 3 real-database tests again.
- Every server call against another district and another teacher, over the real database (`test:callable-isolation:emulator`): 5 of 5.

**Not checked:** a real answer from the AI. No provider was called. Whole suites were not run; nobody asked for them. What can still be sent: a misspelled name, a nickname, a name not on the roster, and a needed word typed small for a student ("give day nine days").

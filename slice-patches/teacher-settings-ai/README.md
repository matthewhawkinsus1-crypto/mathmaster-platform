# The built-in AI changes a teacher's setting for them (teacher settings, step 6)

**Off as shipped** (`TEACHING_SETTINGS_AI`, which also needs `TEACHING_SETTINGS`). The owner's yes to build it: Q588, Q589, and the owner's words of 30 December 2026.
Steps 1 to 5 (the list, the page, the save, the record, Undo) were already built and off. This adds only the AI's part.

| Patch | sha256 | Applies on | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| `01-ON-THE-LINES-TIP` | `926527c76380af28a7d842821367cf956c4355bc4bc9cedfc00981bc8515a955` | `ad2e1ba374aa`, and `3c48a26ae7e4`, which adds only patch files | `e0e6a530627c` | `7ac9869f1c2a` |
| `02-THE-SAME-AFTER-THE-JOINED-SET` | `d9c9dd6ae5af00b6a5e9fd67eff3b04f41d7e69e6453ced30295195c08416a9c` | `3c48a26ae7e4` with `launch-trial-other-side` 02 to 61 applied | `c6e8e9b791d1` | `36b68b01d25c` |

| `03-NAMES-IN-DOUBT-AND-THE-LOG` | `48ad734c98cb47f2038501ccb77ac090e7c6697f85b322a956b7f626075de11b` | after 01, or after 02 | either "after" above | `5883b339c1b0` on 01, `f5df25aafb74` on 02 |

| `04-THE-PROOF-AND-ONEIL` | `a8b6eb68af0e7d09d5bafd9545057fbd0981267b0a8c43dad2e224e53cf8d2d3` | after 03 | either "after" above | `dfcaf1ec6af9` on 01 and 03 |
| `05-LEDGER-JOINED-RECORD` | `26747fc00e7531707943e5d1406e6e85091bff20c6183df584eda6c37fd8928f` | after 04, on the launch line since it took main (`694dccb8007f`, after 53f) | `79143894591f` | `077f1bc5c4d0` |

**On the launch line: 02, 03, 04, 05.** 05 is records only: two import lines that touch there are now one record. 04 is the script that proves a real answer, and a name typed without its apostrophe ("oneil"). The server asks the AI just as before, from one place that the script uses too.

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

The second step, off: **02, 03, 04, 05, as they are.** Tried on the line at `694dccb8007f`, after 53f: no clash; trees `6b02f5f7b192`, `a815fd9bf411`, `79143894591f`, `077f1bc5c4d0`. The switch ledger, now counted from main `23f5bdcca`, is 0 there, and 0 again with 54 to 61 on top, which go on with no clash.

**The three graded notes settings** (notes lane, 08 to 11) reach the AI with no more work: with those patches on too, it is offered `gradedNotesMost`, `gradedNotesUnfinished` and `gradedNotesNextLesson`, and shows Now and New for each. "Full credit when a student's plan fills in the notes" is not a setting, so the AI can never reach it.

What a real answer needs: `A-REAL-ANSWER.md`. How the owner runs it: `THE-ONE-PASTE.md`, which takes the place of steps 2 to 4 of the page in patch 04.

## Checked

- New tests: 14, and 3 over the real database. 27 planted faults, one at a time: every one turned a test red.
- On a laptop in light and a phone in dark, by keyboard: every control 44px or taller, no sideways scroll, axe finds nothing. The phone walk found "Now" and "New" pushed off the screen by the rule for wide tables; cured.
- Built with the switch off, the site is the base's, byte for byte, but for the time stamped into each build.
- Switch ledger from `9c9f13f81`: exit 0, both patches. Lint: 0.
- Tests near it: patch 01, 472 files, 4,588 of 4,589 passed. The one was a rule this broke (ask the roster module for a class's students); cured, and its file and the 792 tests nearest it then passed. Patch 02, on the joined set, after the cure: 3,140 of 3,140.
- Patch 03: 7 planted faults, all red, the audit's own among them; the tests nearest it and the document tests, 2,608 on 01 and 2,657 on 02, 0 failed; ledger and lint 0 on both; the walk in the browser and the 3 real-database tests again.
- Patch 04: 13 planted faults, all red; near tests 799 on 01, and 2,714 on the launch line's second step, 0 failed; lint 0. The script was run without `--send` only. With `--send` it has run only against a stand-in, never with a key.
- Every server call against another district and another teacher, over the real database (`test:callable-isolation:emulator`): 5 of 5.

**Not checked:** a real answer from the AI. No provider was called. Whole suites were not run; nobody asked for them. What can still be sent: a misspelled name, a nickname, a name not on the roster, and a needed word typed small for a student ("give day nine days").

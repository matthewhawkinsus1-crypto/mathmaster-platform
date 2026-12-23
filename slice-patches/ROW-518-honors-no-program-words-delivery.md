# ROW-518: Honors review in a teacher's words

Polish walk row 518. No server change, no Firestore read added.

**The integrator, 16:58 UTC: the owner said yes (Q322). Open as #960.** `ROWS-517-194-518-519-520-Q322-notes.patch` lands last there and puts that in the ledger.

**For the owner:** when MathMaster has no ready-made Honors question for a lesson, the review says so plainly and says what the teacher can do. It no longer shows program names, or a button that cannot be pressed.

| | |
| --- | --- |
| Patch | `ROW-518-honors-no-program-words.patch` |
| sha256 | `8006a962ae84ae972a2d293a161ad8e8e58e8587a61eda4488ee17878ea8d042` |
| Base | `main` `0d0883f23` |
| Resulting tree | `7b37da10ca4b1305aba7fe64f7274fc97781ff6b` |
| Lands on | `main`. Rows 517, 194, 518, 519 and 520 also apply together, in that order, with nothing to change |

## Old and new words

| Where | Old | New |
| --- | --- | --- |
| Heading, when there is none | "Fastest option — no AI required" | "No ready-made Honors question" |
| Line under it | "A vetted no-AI Honors extension is not yet available for this concept (tool:multiAnswer). … Write the Honors question yourself, or use the outside-AI Honors repair instead." | "MathMaster has no ready-made Honors question for this lesson yet. Your lesson was left unchanged." |
| Button | "Add built-in Honors extension (no AI)", which could not be pressed | Not shown |
| Line below | "Building Honors depth with MathMaster AI is turned off. You can still write the Honors questions yourself. You can also copy the request below into an AI tool you use, then paste or upload what it gives you." | "You can write the Honors questions yourself. Or copy the request below into an AI tool you use, then paste or upload what it gives you." |
| Course and TEKS disagree | "This assignment is set to Algebra I, but its (family name) questions are aligned to Algebra II TEKS. MathMaster will not choose a no-AI Honors extension until the course and the TEKS agree." | "This lesson is set to Algebra I, but its questions are aligned to Algebra II TEKS. MathMaster can choose a ready-made Honors question once the course and the TEKS agree." |
| Course not known | "MathMaster could not confirm this assignment's course from its settings or its TEKS, so it will not choose a no-AI Honors extension." | "MathMaster cannot tell which course this lesson is for, so it cannot choose a ready-made Honors question." |
| Course has none | "This assignment's course ("…") is not one MathMaster's no-AI Honors recipes are written for, so none was chosen." | "MathMaster has no ready-made Honors questions for this lesson's course." |
| Question editor, an old Honors question | Printed the family name | "…MathMaster has no ready-made Honors question for its concept yet", or "…for this lesson’s concept" |

Pictures: `ROW-518-shots/`.

## Checks

- The Honors platform tests: 171 pass; on main's code 4 failed, counted before the newest test.
- The newest test is the one audit eleven asked for: all five messages about the course keep to a teacher's words. Five planted faults, each red.
- `tests/browser/teacherWorkflow/honorsCcmrJourneys.mjs`, ready: passes at 1366 and 390; on main's code 3 findings at each size.
- Ledger exit 0, ledger tests 14 pass, lint 0.
- First load, compressed / written: student Home -27 / 0 bytes, teacher Home -46 / 0, sign-in -6 / 0.
- Full platform suite, on the five rows joined (517, 194, 518, 519, 520; tree `d1aab40969c6` on main `0d0883f23`): 22,293 tests, 22,291 pass, 0 fail, 2 skipped (the two always skipped).

## Three tests were rewritten, because they held the old words

- `honorsAiBuilderOff`: it wanted "turned off". It now refuses it, and still wants the two ways that work.
- `honorsExtensionRecipes`: the new sentence in place of the old.
- `honorsRecipeSelection`: it wanted the audit's reason inside the teacher's message. Those reasons speak of generators and recipes, so the reason is now a field of the result (`reason`), and the message must name no family, generator or recipe.


## Left as it was

The question editor's card, on an old Honors question, still says "A vetted no-AI Honors replacement is not yet available" and, for a lesson of the other course, "the vetted recipe for its concept is written for a different course". The walk row was about Review.

## Not checked

- The question editor's card was tested in code, not seen on a screen.
- Dark mode, a real server, a screen reader.

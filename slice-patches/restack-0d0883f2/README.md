# The solver chain on main `0d0883f236ff` (23 December 2026): THE CHAIN TO USE

Main took #944. Twelve of the thirteen, the alternative records and the letter pair are the same files as in `../restack-474dd9ee/`. **One is cut again: 4, the teacher's setting**, sha256 `a95cf48761d771f517dcb5e0f107f115ba45e5563a626b2881a73765a6fd9b8f` (it replaces `5b6724653000`). Not yet read by an audit.

What is new in 4. No product line of it changed.

1. **Ledger record** `LessonPreflightModal.jsx.json`: main added rows to it; both sides' rows are kept, in key order.
2. **Note** `solver-support-slice4.md`: what a teacher sees who changes the setting once students have work.
3. **One test** in `solverSupportPreflight.test.mjs`, through main's own guard. With `toolPolicy` taken out of that guard, it goes red.

## The setting once students have work (#944, the owner's Q280)

The setting is stored in `toolPolicy`, which main now holds in place once any student has work in the lesson. In a district with the solver on:

- The switch in Review / Edit Setup still moves, and nothing beside it says it is held. The save is refused, and the review stays open: "Nothing was saved. Students already have work in this lesson, so its calculator and tools cannot change. To use the new setup, duplicate the lesson and change the copy. To save anything else here, first put back what cannot change."
- Put back as it was, a new title or date saves.
- **So a teacher cannot turn the solver off, or on, in a lesson under way.** The calculator follows the same rule.
- The words say "calculator and tools", never "the solver". They are main's; we add none.

## The rest

Order, landing forms, what each cut does and how to try it: `../restack-c9734b4b/README.md`, unchanged. Existing checks the cuts edit: `../restack-2e9ff54b/EDITED-CHECKS.md`, unchanged (the new test is in our own file). Trees and hashes: `ROWS.txt`.

Last trees: thirteen `a0aba4045ab1`; with the alternative records `c7656e6ba86d`; the letter pair on the thirteen `08a9770cdb15`, on main alone `39074a521730`. Switch ledger exit 0 at each step, and for the alternative form against main.

Finished on this main so far: the setting's own test file, 10 of 10. The light checks that passed on `474dd9eef5ed` are running again here.

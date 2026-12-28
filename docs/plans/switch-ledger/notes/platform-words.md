# The platform's own hints and tips, shortened (lane: moving explanations and guided notes)

Box **a**, a visible change with no switch. The limits are in `docs/plans/2026-12-22-moving-mini-explanations-design.md`, section 5; the owner accepted them on 22 December 2026, for the platform's own words only. The owner read the before-and-after table and said yes on 24 December 2026 (Q354), except four hints that said less when short: those stay word for word as they were, and `writingStandard.test.mjs` names them.

- The hint families and the fallback hints (`src/platform/supports/`), and the tips (`src/guidedNotes.js`): the same help in the same order, in at most 20 words (a tip, 25). No lesson file changes. A question has as many hints as it had, except 16 My Math Path questions (13 in Algebra 1, 3 in Grade 8). Each of those loses one that was empty, such as "Work from the graph of f(x) = x - : .", with nothing after the colon.
- `esSupport.js`: the Spanish of each new sentence. Lines nothing says any more are removed. It loads only for a student who asks for Spanish.
- Three saved copies of what a question's supports say are updated (`tests/platform/fixtures/*SupportSurfaces.json`), in their hints alone.

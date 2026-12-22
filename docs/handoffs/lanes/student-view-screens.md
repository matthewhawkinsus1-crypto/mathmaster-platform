# Lane: the new student view's screens (slices 3 and 4)

Branch `claude/lane-student-view-screens`, from `main` `c874fbe1d87f`. Everything is behind `NEW_STUDENT_VIEW`, off.

| Slice | What | State |
| --- | --- | --- |
| 3 | Assignments list, assignment page | Patch cut; full suite still running. Notes: `slice-patches/SV-3-delivery.md` |
| 4 | Home | Patch cut; full suite still running. Notes: `slice-patches/SV-4-delivery.md` |

## Questions with the integrator (built the recommended way)

1. Hiding a grade: the frame owns the choice and passes it in; until then grades show.
2. Late Pass reads: uses and policy when Assignments opens; uses only when Home opens.
3. "Ask my teacher" with no question open: left off.
4. The mock-up says missing work "counts as 0 until it is done". MathMaster's own number leaves missing work out, so today's true words are kept: "N missing — your Classroom grade may be lower".
5. Rewards and Recommended skills are not on the new Home; the design puts them in Rewards and My Path.
6. A "Can reopen" row with no pass in hand still shows, and says the student does not have one right now.

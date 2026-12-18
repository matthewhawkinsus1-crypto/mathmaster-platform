# LP1: a second Late Pass on one assignment

Slice LP1, built on `main` `33782fbd1` as `slice-patches/LP1.patch` (carried on
`claude/lane-restroom-pass`). The design is section 1 of
`docs/plans/2026-12-18-five-classroom-faults.md`. Audit three confirmed it, and
on 2026-12-18 (about 16:10 UTC) the owner said "Accept all suggestions".

**Every hunk is box (c): no behaviour change for today's district.** The new
behaviour sits behind a class setting whose default is the old rule:
`latePassClassPolicies/{classId}.perAssignment`, read by
`latePassPerAssignment` in `functions/shared/latePass.mjs`. The setting takes 1
or 2. Anything else, a missing setting included, reads as 1: "one Late Pass per
assignment", as the plan says. No class has the field today, so every class
reads 1.

With 1, the tests in `tests/platform/latePassSecondUse.test.mjs` show that
today's answers stand:

- The same assignment is refused after its window ends, and a second press is a
  replay that writes nothing. This holds with no setting saved, with 1, and
  with 7.
- An undone use kept in `previousUses` keeps the same five fields as before,
  and counts as before. Once it is overwritten, it does not count.
- The teacher's list has one entry per use document, with no new field.
- The gradebook's class line counts as before.
- The student's list hides used work for good.
- `normalizeLatePassPolicy` keeps its four fields, so no answer that carries
  the policy gains one.

**The one difference with 1.** My Rewards now reads the class's Late Pass
settings document (`loadLatePassClassPolicy`, which already existed) beside
the student's uses when it opens. That is one more read, which the rules
already allowed. It changes nothing on the screen, because with 1 the list is
the same.

**With 2.** This is the owner's "at most two":

- A second use is blocked only while the first's window is open. A double
  click still spends nothing.
- The first use is kept in `previousUses`, with `reopens`, `creditBefore` and
  `markingPeriodId`.
- Each use counts against the weekly limit, "one open at a time", "With your
  passes", the class line and the teacher's list. An earlier use is marked
  `earlier` and can't be undone on its own.
- A third use is refused.

**A new input on an existing function: `setLatePassClassPolicy.perAssignment`.**
The lead approved it on 2026-12-18 and is telling the owner.

- It takes 1 or 2, and is optional. Any other value is refused with
  `invalid-argument`, and nothing is written. As before, only the class's
  teacher of record (or the root administrator) can save.
- Left out, the stored value is kept. A class that never stored one stores
  none. Its document (the same keys, in the same order) and the answer
  `{ outcome, policy: { enabled, pricePoints, perWeek, openAtOnce, revision } }`
  are then today's, byte for byte.
- Given, or kept, it is stored on the document, and the answer's `policy`
  carries `perAssignment`. A stored value outside 1 or 2 is not kept.
- The teacher's Late Pass settings gain a select, "Uses on one assignment",
  with "1 (default)" and "2". It is sent only when the teacher changes it.
  Otherwise the call is exactly today's.
- The teacher's read of a student's rewards gains one field, `earlier: true`,
  and only on the entry of an earlier use. That happens only with 2.

The tests pin both key sets, with the setting and without it.

Mutations: 22 were run (15, then 7 on the input), and 21 went red. The green one
(`perAssignment <= 1` changed to `< 1` in `latePassCandidates.js`) changes
nothing: the next line returns true for 1 anyway.

**Flagged for the owner (the lead agreed, 2026-12-18).** The counts read only
earlier uses that stand. An earlier use that was undone and then overwritten
by a new use on the same assignment stays forgotten, as it is today. That can
happen with "open at once" of 2 or more: the undo comes in the middle of the
window, and the student starts a new use on the same work at once. It is one
filter in `standingEarlierUses`, if the owner wants that use counted while its
window runs.

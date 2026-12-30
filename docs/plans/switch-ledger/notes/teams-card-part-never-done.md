# A part never done after a Recovery only: the student's TEAMS card, and a teacher's make-up

Box **d**: a fix. On a closed lesson where a student did only a Recovery, each part they never did said "Turned in, not in TEAMS yet" on their own card, and the estimate left it out, so the estimate read higher than it should.

Such a part now says "Missing", and the estimate counts it as 0, as for any missing work. The card's words are unchanged: "It counts missing work as 0" was not true of these parts, and now is.

- With no make-up finished, the part stays blank in TEAMS and no zero is sent (Q598).
- The teacher's class outlook and the family message read the same card, so their count of missing work now has these parts too.
- The DOL's own Recovery is offered as before. A teacher's make-up that raises the grade is offered up to its cap.

## A finished make-up counts again (Q725)

Between 28 December 2026 and this release, a student who did only a Recovery and then finished the teacher's make-up got nothing for it in TEAMS, where a student who did nothing at all got the make-up score. Both get it now.

- A teacher has nothing to do. The published grades are rebuilt every 30 minutes, 6:00 to 22:00 Central, and the next Sync fills the blank.
- A make-up finished before this release counts too, from the first publish after it.
- What a teacher put in TEAMS is treated as for any student: a code, a cleared cell and a higher number stay. A lower number typed by hand is raised to the make-up score, as that rule does for everybody.
- Google Classroom has no make-up raise: nothing changes there (Q603).

## The rest
- Work that waits on the teacher (a held Recovery, a grade that needs review) still says it is turned in.

Functions only: no change to the site's own files, and nothing to run. The published copies already say which parts these are.

Held by `tests/platform/myTeamsRecoveryOnlyCard.test.mjs` and `tests/platform/teamsMakeupAfterRecoveryOnly.test.mjs`.

# Emptying a class's TEAMS section asks before it unlinks (review of a new teacher's first hour, finding 58)

**Three hunks, box a. Owner's yes to the words: Q280, 23 December.** No switch: Grade Export and the new view's TEAMS tabs share this card.

**Before.** Emptying the box and pressing "Save sections" unlinked the class at once, and its grades stopped going to TEAMS. With nothing linked, it said "Unlinked from TEAMS" though nothing had been.

**After.** For a linked class, the app's own question window opens first, on "Keep it linked":

> **Unlink Algebra I — Period 1 from TEAMS?**
> It is linked to 15001/01. MathMaster stops sending this class's grades to TEAMS until you type a section and save again.
>
> Keep it linked / Unlink

Keeping it puts the section back in the box. With nothing linked, the card says "Type a TEAMS section first." and sends nothing.

**What does not change.** The server, what unlinking does, and saving a section that is typed.

**First load.** 0 bytes. Grade Export's own file grows by 136 compressed bytes (434 raw); it loads when a teacher opens Grade Export or TEAMS.

**Tests.** `tests/platform/teamsUnlinkAsks.test.mjs`; T1 in `tests/browser/teacherWorkflow/teamsRemovalJourneys.mjs`.

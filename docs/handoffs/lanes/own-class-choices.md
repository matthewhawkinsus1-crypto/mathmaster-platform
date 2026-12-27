# Lane: only a class's own teacher changes its Path, pacing and skills

Branch `claude/lane-teacher-settings-step-1`. The owner's yes to build it: Q587 (T15), 26 December 2026. Two parts, sent apart. **Turning it on is its own question.**

**Today** the three are shared documents that hold every class (`settings/classPacing`, `weeklyPathGoals`, `skillOverrides`). A teacher's browser writes the whole document, so any teacher can change any class, and a page left open puts back what a colleague has just changed.

**Part 1, behind `OWN_CLASS_CHOICES`, off.** A save goes to the server (`teachingSettings`, action `classChoice`; `functions/shared/classChoicesStore.mjs`), which checks the class's teacher of record and changes only that class, in one transaction. Every screen and server job reads the same documents in the same shape. While district copies are written too, each copy is changed from its own content.

**Part 2, `firestore.rules`.** A teacher's browser can no longer write the three documents. The main administrator still can, as with every other settings document.

## Order

1. The server, then the site, with part 1 switched on.
2. The rules, only once no open page is older than that. Before it, they would refuse every save of these three.

To go back: the rules first, then the switch.

## What it decides

- A co-teacher who is not the class's teacher of record can no longer change these. Neither can the main administrator from the class's page.
- A choice saved long ago under a period, not a class, is still read, and can no longer be changed or removed by a teacher. Saving for the class replaces it for that class.
- An archived class cannot be changed.

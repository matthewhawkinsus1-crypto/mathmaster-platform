# Lane: Teacher settings, step 2: the rules on the lesson

Branch `claude/lane-teacher-settings-step-1`. The design: `docs/plans/teacher-settings-design.md` on `claude/lane-teacher-settings-design`, step 2 of part 7.

**State: waiting for the owner's answer (Q576).** His yes to step 1 (Q562) does not cover step 2. No product code of step 2 is written.

## The question

When a lesson is given to a class, the server writes that class's rules onto the lesson. A rule changed later applies to new lessons only (the design's T4).

## Built while it waits: tests only

`tests/platform/lessonRulesHeldToday.test.mjs` holds made-up saved lessons and what they are worth, allow and close at today, as plain numbers worked out by hand: the grade (on the server and on the screens), late work, tries, partial credit, Warm-Up and exit ticket minutes, and Recovery. Every later step must leave it green.

## If the answer is yes

- A server function writes the copy just after a lesson is given. A lesson without its copy reads as today's rules.
- No browser can write the copy: one change to `firestore.rules`.
- The lesson's own district is held on it. Nothing in `src/platform/district/` is touched.
- Off by its own switch. A first load grows by 0 bytes while it is off; the measured number with it on goes to the owner before any switch.

# Administration's "Your school" page, first slice

Box **b**: behind `YOUR_SCHOOL`, which is off. The owner's yes to build it: Q343, 23 December 2026. The yes to merge it, switch off: Q406, 24 December 2026. Turning it on is its own question.

**With the switch off, nothing changes:** the built files are the same, byte for byte.

**With it on:** the root administrator has a first tab in Administration. It shows the time zone, the current marking period, the periods in a day, today's bells, three counts, and a line for each thing that is missing. "Not set yet" stands for a fact nobody has recorded. It shows no person and changes nothing. Administration still opens on Classes & rosters.

**What it reads:** the list Classes & rosters reads (`listSignInAccess`), once when it opens. Only the counts are kept.

Held by `tests/platform/yourSchool.test.mjs` and `tests/browser/teacherWorkflow/yourSchoolJourneys.mjs`.

# The administrator is held to its own district

Box **b**: behind `requestDistrictFromAccount`, which is off (release R2 turns it on). The owner's decision that an administrator sees one district: Q40.

**With the switch off, nothing changes:** nothing more is read, and every answer is the same.

**With it on:**

- An administrator's request that names a class, student, lesson, staff account or other record of another district is refused before anything runs: "That record belongs to another district." The four callables that publish a lesson to Google Classroom ask it of every teacher.
- The sign-in list, the class codes and the administrators' log hold the administrator's own district only.
- With one district nothing is refused. A record that names no district is not refused either, but the three lists ask for records that name the district, as the class list already does: the backfill comes first.

**What it costs:** one small read for each record an administrator's request names. Teachers and students: none.

Held by `tests/platform/administratorDistrict.test.mjs`, and measured callable by callable by `tests/integration/demoDistrictRehearsal/callableSweep.test.mjs`.

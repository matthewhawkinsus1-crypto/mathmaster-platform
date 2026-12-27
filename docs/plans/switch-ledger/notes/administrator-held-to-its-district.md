# The administrator is held to its own district

Box **b**: behind `requestDistrictFromAccount`, which is off (release R2 turns it on). The owner's decision that an administrator sees one district: Q40.

**With the switch off, nothing changes:** nothing more is read, and every answer is the same.

**With it on:**

- An administrator's request that names a class, student, lesson, staff account or other record of another district is refused before anything runs: "That record belongs to another district." The four callables that publish a lesson to Google Classroom, and the one that adds people to a Test, ask it of every teacher.
- The sign-in list, the class codes and the administrators' log leave out another district's records.
- With one district nothing is refused. A record that names no district is not refused, and is still in the lists, so no student disappears from their own teacher. Classes are the exception: they are asked for by district, as the class list already does.

**What it costs:** one small read for each record an administrator's request names. Teachers and students: none.

Held by `tests/platform/administratorDistrict.test.mjs` and `tests/platform/listingsHeldToTheDistrict.test.mjs`, and measured callable by callable by `tests/integration/demoDistrictRehearsal/callableSweep.test.mjs`.

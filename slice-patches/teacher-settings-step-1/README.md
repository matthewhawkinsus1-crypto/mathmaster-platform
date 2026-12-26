# Teacher settings, step 1: the patch

The page: `docs/handoffs/lanes/teacher-settings-step-1.md`. Everything is behind `TEACHING_SETTINGS`, which is off. This is the second cut, after audit eight. It replaces `02bb0bd3cf09`.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: `07714767a9efbe4c4228b389490c7c531bb4f1bf`) | | `8ef84cfa02596463030f37e264eafe6d16f699db` |
| `01-teacher-settings-step-1.patch` | `0ebdd183a6a3cfc09f0abaf79ff4664f79e48a122a2afa788b426fad2811023a` | `1e21b48ae480e84c7500b8a2909259cbaedb80e0` |

The tree is `git write-tree` after `git apply --index`.

## New in this cut

1. **No setting reaches a lesson with a Test.** Assignment Review opens it with today's dates and minutes, so Corrections and the Retest end as they do today. The teacher can still change them there. The settings page says in one line that Tests keep their own dates. The test tries every setting at each end of what it allows.
2. **No save leaves a class without sections.** A save or an undo is judged on the levels together, for each of the teacher's classes, and the refusal names the class. Choices stored that way all the same (a class that came from another teacher) give today's four sections, and stop no other change.

**The other settings, looked through for the same reach:** in Assignment Review, none reaches a lesson with a Test now. In Create and Assign, the Test section's three settings (on, questions, version) still fill the request the teacher copies out. They set no date and no window, so they are left.

## Results on the end tree

| Check | Result |
|---|---|
| `npm run test:platform` | Still running when this was pushed; the result follows |
| Emulator: callable isolation | Runs after the suite; the result follows |
| Browser, switch on (`startingValuesJourneys.mjs`): laptop 1366 light, phone 390 dark, both teacher views | exit 0: 102 checks, 0 findings |
| Switch ledger; lint | 0, every hunk box b; exit 0 |
| Build, switch off | All 825 files are byte for byte the base's |
| Broken on purpose, the new parts | 8 of 8 caught |

From the first cut, not run again because no rule or record path changed: `npm run test:rules` (495 pass), district export and purge (6), account merge (16).

## First load, gzip bytes

The built files are the base's, so nothing grows: sign-in 137,460; Student Home 665,664; Teacher Home 784,119. With the switch **on** it was not measured.

**Not run:** `npm run build:firebase`, the other browser journeys, and the rest of `tests/integration`.

**Tables regenerated because a callable and four record paths are new:** callable isolation, touched before refusing, the two district isolation matrices, the rules permissions, the data map. In the two isolation tables and the matrices, only new rows were added; no existing row changed.

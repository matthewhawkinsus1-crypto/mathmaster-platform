# A second district from nothing: three patches

Base: `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627c`). Apply in order with `git apply --index`. They also apply, unchanged, on the launch trial's end. The list they come from: `LIST.md`. The walk's scripts: `walk/` (emulators only, inside the sealed rig).

| Patch | Tree after | What | Switch |
| --- | --- | --- | --- |
| `01-OPERATOR-TOLD-WHAT-THE-RECORD-DOES` | `f2897c2c7edd` | The record's tool and the readiness report say what is true of this checkout's switches | none: two operator tools, no screen and no server code |
| `02-ACTION-CENTER-KINDS-FOLLOW-THE-DISTRICT` | `33fd9f8aace8` | No Discipline Tracker, none of its three kinds in "Action type" | `SCREENS_FOLLOW_DISTRICT`, off |
| `03-NO-GRADEBOOK-QUESTION-WHERE-THERE-IS-NONE` | `54924363e6a8` | A student's device asks for a gradebook average only where the district shows one | `SCREENS_FOLLOW_DISTRICT`, off |

The sha256 of each is in `SHA256SUMS`. What was run, with counts: the status file, `docs/handoffs/lanes/second-district.md`.

**Assertions changed, none loosened.** Three tests held the old words: `districtProfileFile`, the `districtRecords` suite (a comment) and the two-district rehearsal; they now ask for the note itself. One of them, "no note for a listed district", looked for the word INERT and could no longer have failed; it now looks for any note. `myTeamsGradesClient` held the line before the call; it now holds the new line too.

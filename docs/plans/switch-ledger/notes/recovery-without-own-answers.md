# A completed Recovery with no other answer on the lesson

Box **d**: a fix. The student's and teacher's screens now count the Recovery, as Classroom passback already did.

Grade Export and the TEAMS publish send the recovered part only. A part with no answer stays blank there and is listed for the teacher; no zero is sent by itself. The owner decided it stays blank (Q598), and that Google Classroom does the same (Q603): one shared rule, `isPartLeftBlankAfterRecovery`, decides for Grade Export, TEAMS and Classroom section columns, held by `tests/platform/recoveryOnlyBlankEverywhere.test.mjs`. A whole-assignment Classroom column is one number and is unchanged. A grade Classroom already holds is not changed.

**Site and functions go out together:** the scheduled TEAMS publish uses a copy of the site's grading code, made when the functions are deployed.

Held by `tests/platform/recoveryWithoutOwnAnswers.test.mjs`.

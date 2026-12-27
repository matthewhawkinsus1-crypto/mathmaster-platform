# A completed Recovery with no other answer on the lesson

Box **d**: a fix. The student's and teacher's screens now count the Recovery, as Classroom passback already did.

Grade Export and the TEAMS publish send the recovered part only. A part with no answer stays blank there and is listed for the teacher; no zero is sent by itself. Whether zeros should be sent is the owner's question (Q598).

**Site and functions go out together:** the scheduled TEAMS publish uses a copy of the site's grading code, made when the functions are deployed.

Held by `tests/platform/recoveryWithoutOwnAnswers.test.mjs`.

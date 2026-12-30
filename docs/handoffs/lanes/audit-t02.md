# Audit, track 2: the coordinator's role

Branch `claude/lane-audit-t02`. No product code here. A security finding is never described on this page: it says "detail with the owner".

## State: ready, waiting for the lane's first piece (30 December 2026)

- **Verdicts so far:** none. The lane's branch was not on the remote when this was written.
- **Base read:** `ad2e1ba374aa`, tree `e0e6a530627c`, the tip of `claude/lane-after-release-set`. Each verdict names the base the lane cut on; if it differs, the figures below are taken again.
- **The sealed rig** (`8590bdb9345e`) starts on that base and ended in "proved". Stopped again.
- **First load of the base**, `measure.mjs`, sign-in / student Home / teacher Home: 138,273 / 663,035 / 789,202 gzip bytes.
- **The base's built site** is kept here (830 files, build stamp fixed), to compare byte for byte with a switched-off build.
- **Not run yet:** any suite. There is nothing to audit.

## What each piece will be tried against

Read for this: the sign-in labels (`functions/shared/platformRoles.mjs`), the server's role checks (`functions/functionsCommon.js`), the request wrapper (`functions/lib/districtRequest.js`), the role helpers of `firestore.rules`, the owner's order (Q689) and the coordinator reports design of 22 December.

1. **The design's questions:** at most ten, each one line a non-programmer can answer yes or no. They cover what Q689 asks: what a coordinator sees first, which screens serve them, school or district, who appoints one, and how "no student names" is held.
2. **"No student names" is held by the server and the rules,** never by a hidden column: the raw answer is read, not the screen.
3. **Every other role** (signed out, student, teacher, administrator of a district, platform administrator) asks for what a coordinator may read. Each is refused unless the design says otherwise.
4. **A coordinator of another school, and of another district,** asks for the same, with the district rules' switch absent, off and on.
5. **A coordinator** tries to read a student's record and to write anything the role does not allow, by the rules and by each callable.
6. **The role itself:** nobody gives it to themselves; taking it away takes effect; an old, unverified or mislabelled sign-in gets nothing.
7. **Small groups:** whether a result can be traced to one student by a small class or by subtracting one figure from another.
8. **Off is off:** the built site is the base's, byte for byte, and with the server's switch off no account's labels change.

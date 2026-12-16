# Slice J: why each box

Slice J (the creation stamp, function list 1; the owner's yes of 2026-12-12), cut from the spine `92fb60161` and cut down to one function by the lead's decision of 2026-12-16. Its 4 hunks under `functions/` and the box of each. The boxes and their wording were taken by key from the spine's records; this file says, per hunk, why the box holds and which test holds it.

**One trigger is added: `stampCreatedAskTeacherQuestion`.** It returns at once, reading and writing nothing, unless both `requestDistrictFromAccount` and `stampNewWrites` (`DISTRICT_TENANCY`, `functions/shared/districtTenancy.mjs`) are on; both are off as shipped. Deployed, it costs one invocation per new ask-teacher question and nothing else.

**Why one, not four.** `stampCreatedResponseCheckpoint`, `stampCreatedPresence` and `stampCreatedSpotlightFrame` are no longer part of J. The browser rewrites those records whole on every save: `transaction.set` per checkpoint revision, `setDoc` per presence heartbeat, `setDoc` per spotlight frame. The rules accept a whole save with no `district`, so a stamp put on at creation is gone at the next save. An ask-teacher question is created once and then only updated, so its stamp lasts. This was found by the connectors lane's outage hunt and `docs/plans/2026-12-16-real-shape-sweep.md` (B1), and confirmed by the audit.

**The emulator proof lives in K's suites**, which J's code is needed to pass:
- `tests/integration/recordDistrict/recordDistrict.test.mjs`:
  - "one creation stamp is exported, for ask-teacher questions";
  - "each creation stamp, fired as deployed and not under withRecordDistrict";
  - "why the stamp is on ask-teacher questions alone": it lasts through the app's own updates, and a whole save takes it off.
- The district-jobs suite: a stamped question is expired by its own district's pass alone. A checkpoint, presence or frame re-saved whole with no district is acted on by no scoped pass.

In this slice alone the proof is the unit tests named below.

Boxes: (b) 4. None (a), none (e).

## `functions/lib/creationStamp.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+1,115 (added)` | `e3e339498fcf9699` | b | the creation stamp, cut to ask-teacher questions (the owner's yes of 2026-12-12; the lead's decision of 2026-12-16: checkpoints, presence and spotlight frames are rewritten whole by the browser, so a stamp would not last), called by stampCreatedAskTeacherQuestion (functions/platformFunctions.js); a missing anchor is no longer kept a minute (the audit's J3); with requestDistrictFromAccount or stampNewWrites off (as shipped) it returns at once, reading and writing nothing; creationStamp.test.mjs, tests/integration/recordDistrict, the district-jobs suite | `creationStamp.test.mjs`: "one collection" (the three whole-saved collections refused), "off" (as shipped or with one switch only: nothing read, nothing written), "on", "the audit's J3"; emulator: `tests/integration/recordDistrict` (see above) |

## `functions/platformFunctions.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+8` | `a9b86fd65f87330c` | b | the creation stamp exported for ask-teacher questions alone (stampCreatedAskTeacherQuestion; the owner's yes of 2026-12-12, cut by the lead's decision of 2026-12-16): each new question is stamped from its student's class; with requestDistrictFromAccount or stampNewWrites off (as shipped) it returns at once, reading and writing nothing; tests/integration/recordDistrict ("off writes nothing"), creationStamp.test.mjs | `districtStampTriggers.test.mjs` (`exports.stampCreatedAskTeacherQuestion = onDocumentCreated(`); `districtRequestCoverage.test.mjs` (event 9 functions, 8 wrapped); `creationStamp.test.mjs` "off" |
| `+10` | `197c482846e613b2` | b | the creation stamp exported for ask-teacher questions alone (stampCreatedAskTeacherQuestion; the owner's yes of 2026-12-12, cut by the lead's decision of 2026-12-16): each new question is stamped from its student's class; with requestDistrictFromAccount or stampNewWrites off (as shipped) it returns at once, reading and writing nothing; tests/integration/recordDistrict ("off writes nothing"), creationStamp.test.mjs | `districtStampTriggers.test.mjs`; `districtRequestCoverage.test.mjs`; `creationStamp.test.mjs` "off" |
| `+198,22` | `7ce147f703eb2a4c` | b | the creation stamp exported for ask-teacher questions alone (stampCreatedAskTeacherQuestion; the owner's yes of 2026-12-12, cut by the lead's decision of 2026-12-16): each new question is stamped from its student's class; with requestDistrictFromAccount or stampNewWrites off (as shipped) it returns at once, reading and writing nothing; tests/integration/recordDistrict ("off writes nothing"), creationStamp.test.mjs | `districtStampTriggers.test.mjs`; `districtRequestCoverage.test.mjs`; `tenancyInventory.mjs` (the one in TENANCY_FUNCTIONS); `creationStamp.test.mjs` "off" |

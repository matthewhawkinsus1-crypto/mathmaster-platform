# Restroom pass: what turning it on for one district would take

On paper only, for the owner. Nothing here is built, no switch is flipped, and nothing is deployed. It reads the design (`docs/plans/2026-12-16-restroom-pass-district-design.md`, sections 6, 9, 10, 12 and 13) against what the lane has built: steps 1 to 3, on the spine at `9d869dab1`.

## In short

- **Not yet possible.** The teacher's side (build step 4) is not built. Without it no teacher can turn a class on, see the line, approve, or press Back. The pass must not be turned on for anyone until step 4 is built, reviewed and on main.
- **After step 4, seven things happen in order** (below). Three are your yeses that touch the whole platform: stamping, the claim check, and the one release that lets browsers ask. Then the deploys, the district's switch, its schools, and one teacher turning on one class.
- **For tx-desoto, the district the program already knows,** the district's switch, schools, retention and district-wide limits would be set in `functions/shared/districtProfileData.mjs`. Its entry holds no restroom pass under `features` or `settings` today, which reads as off. They would change only by a reviewed release, never by the operator script, which refuses that district by design.
- **The way back is one step at a time**, smallest first: the class, then the district, then the release. Two gaps must be closed first (section 5):
  - With the district's switch off, neither the teacher nor the student has a screen to close a pass. Only the nightly job closes it, that night.
  - For a district kept as a record whose district-wide rules are set, the operator script refuses `--off` today.

## 1. What must be on main and released first

| What | Where it stands | Needed because |
| --- | --- | --- |
| Steps 1 to 3: the switch and rules, the server (functions 1 to 10 and the nightly job), the student's card | On the spine (`9d869dab1`), not yet on main | The pass itself |
| **Step 4: the teacher's side.** The strip on every teacher screen, the line, Approve and Not now, Back, Give a pass, the chime, the class settings (on/off and limits), and the "no limits apply" mark | **Not built** | Without it a request can never be approved, and no class can be turned on (`restroomPassClassPolicies/{classId}.enabled` is set only by the teacher, through `saveRestroomPassClassPolicy`) |
| Cloud Functions deploy of the pass's functions and its nightly job (`tidyRestroomPasses`, 2:41 in Chicago) | Code only | Every action goes through them |
| Rules deploy (`firestore.rules`, the eight collections) and the indexes (`firestore.indexes.json`) | Files only, "live only at your deploy" | The student reads its own ticket and its class's line; the teacher reads open passes; the history queries need the indexes |
| **One Hosting release with `RESTROOM_PASS_MAY_ASK` true** in both starters (the student's in `WorkAtAGlance.jsx`, the teacher's from step 4, held equal by a test) | `false` | Until then no device asks the server. This is N14. |

The deploys can go out before any switch: with the district's switch off, the functions start nothing, and the rules grant nothing because no pass record exists.

**What the release costs (N14):** after it, every teacher's and student's Home, in every district, calls `restroomPassState` once after drawing. That includes districts with the pass off.

The design meant a device to keep an "off" answer for an hour, about one small call per person per hour. Today that holds only for an answer of `{ on: false }`. In a district whose switch is off, `restroomPassState` is refused with an error (`districtFeatureOff`) instead of answering. The starter keeps nothing after a failed call, so it would ask on every Home.

**This must be fixed before the release.** The fix is in the browser only: the starter treats that refusal as "off" and keeps it the hour, with a test. It is put to the lead, not built.

## 2. The switches, in order

Every one of these is off today. The pass is on for a class only when all of 1 to 4 below hold (`restroomPassOnForClass`; a test tries every combination).

| # | Switch | Who decides | How it changes | Release? |
| --- | --- | --- | --- | --- |
| 1 | `DISTRICT_TENANCY.stampNewWrites`: every new record carries its district | You (its own conditions, tenancy design) | Code constant | Yes (functions) |
| 2 | `DISTRICT_TENANCY.claimRequired`: no sign-in is assumed to be the current district's | You (N1) | Code constant | Yes (functions) |
| 3 | Deploys of section 1, and the one Hosting release with `RESTROOM_PASS_MAY_ASK` true | You (N14) | Deploy and release | Yes, once |
| 4 | The district's switch, `features.restroomPass` | You, on the district's written request | tx-desoto: it would be set in `districtProfileData.mjs` (a reviewed release). A district kept as a record: `scripts/set-district-restroom-pass.mjs` (dry run, fingerprint, `--execute`, receipt), and that also needs `knownDistrictsFromRecords` on. See section 5 on turning it off again | tx-desoto: yes. A record district: no |
| 5 | `settings.restroomPass.schoolsOn: 'all'` | You, with the district | Same place as 4, in the same change | Same as 4 |
| 6 | One class, `enabled`, with its limits | That class's teacher | The class settings (step 4) | No |
| 7 | Readiness line 15 (`scripts/district-readiness.mjs`) before and after, and the switch ledger rows | Staff | Read only | No |

**N1's narrower choice is not built.** The design offered an alternative to step 2: sign-ins carry their district (`issueDistrictClaim`) and only the pass refuses callers without one. The build does not have it. `restroomPassAvailable` needs both stamping and `claimRequired`, and the tests hold that. Choosing it would be a small, separate change with its own review.

**Classes do not carry a school yet (N3).** So `schoolsOn` can only usefully be `'all'` or none. One school alone is not possible until the class's `school` field exists.

## 3. What you decide for the district

**Per district (switch 4 and 5's place, the district's profile or record):**
- On or off.
- Which schools: `'all'`, or none (see N3 above).
- How long records are kept: this school year, deleted on a summer date (default July 1, N5), or a number of days after each pass, as a contract says.
- The district-wide rules every class works inside (defaults in `restroomPassSettings.mjs`):

| Setting | Default | What it means |
| --- | --- | --- |
| `noPassStartMinutes`, `noPassEndMinutes` | 0, 0 | Minutes at the start and end of each period with no passes |
| `noPassPeriods` | none | Periods with no passes (lunch) |
| `weeklyLimitAllowed`, `weeklyLimitDefault` | allowed, none | Whether a teacher may set a weekly limit, and the starting value |
| `passTiersAllowed` | no | #775's Bronze, Silver and Gold passes instead of a number |
| `maxOutAtOnceDefault` | 1 | How many from one class may be out at once before Approve asks again |
| `reminderMinutes`, `longAbsenceMinutes` | 5, 10 | When the teacher's strip reminds, and when it shows a long absence |

**A gap to know about:** the operator script changes only the switch, the entitlement, the schools and retention. For a district kept as a record, the district-wide rules in this table are set when its record is first written (`write-district-record.mjs --profile`), and no tool changes them afterwards. For tx-desoto they would be in `districtProfileData.mjs`, changed by a release. If a pilot needs to adjust them often, that is a later tool.

This gap also blocks the way back: see section 5, point 2.

**Per class (the teacher, in step 4's class settings, inside the district's rules):** on or off, a weekly limit or none, how many out at once, the nudge, tiers if the district allows them, and "today is different".

**Who is marked "no limits apply":** the teacher, per student, per class. You do not choose students. What is yours is the rule: a marked student goes at once and looks like a teacher-given pass on the board (#775 9). The mark stays across a new school year with "Still applies?" (N12). Nothing the student's device receives differs (pinned).

**Questions still open, which the pilot would run on with the recommended defaults unless you say otherwise:**
- #775 1 to 6: Emergency with one confirm and no cap; numbers only in the line; the gentle nudge; no weekly limit in the first two weeks; no pausing; no pattern evidence.
- N7 (logging school administrators' views), N11 (a new teacher sees nothing from before), N13 (the outbound connector stays none).
- The campus administrator's 11 questions (#775 §16).

## 4. Day one

**The teacher** (step 4, from design 2.1):
- A quiet grey strip under the top bar on every screen, with **Give a pass**.
- They open the class's settings, turn the pass on, and choose a limit or none.
- When a student asks, the strip shows how many are waiting and who is next; **See the line** opens Approve and Not now.
- When a student is out, the strip shows their name and the time out, with **Back**. **Names** hides names on a projector.
- An Emergency turns the strip red with a different sound.

**The student** (built, pictures in `docs/plans/assets/restroom-pass/step3/`):
- On Home, a card says where passes stand: "Passes are open.", "Passes open in 5 minutes.", "Class is not in session.", and so on.
- **Ask to go** puts them in line. They see their number, never names.
- After Approve, the whole screen becomes the timer, counting up, with one big **I'm back**.
- **Emergency** asks once, then they go. The timer says the teacher has been told, after a reload too.
- **My passes this year** lists their own passes: date, period, time out, pass or emergency. There are no counts.
- Every state ends with "You can always ask your teacher in person."

**Nobody else sees anything yet.** The school administrator's page, sharing, and the district counts are step 6, waiting for the roles lane. District counts would show nothing for one class anyway (7.4).

## 5. The way back

Smallest first. Each step leaves the earlier ones in place.

1. **One class:** the teacher turns it off. No new requests in that class. A student already waiting is told the pass is off (`classPolicyInForce` answers first), and the request is closed by the nightly job that night (pinned in `restroomPassStep2.test.mjs`). Anyone out can still be marked back by the server's closing actions; step 4 must show them to the teacher.
2. **The district:** switch 4 off, in the same place it was turned on. Starting anything is refused at once on the server.
   - **The closing functions skip the district's switch:** leave the line, "I'm back", Back, Clear, Not back yet.
     - `districtFeatureGate.test.mjs` already pins that they get past the switch, and that the starting ones are refused.
     - `restroomPassStep2.test.mjs` pins what they then do in the store with the district's own switch off: leave, I'm back, Not back yet, Clear and Back all close, and nothing new is created.
   - **But nobody has a screen to call them.** With the switch off:
     - the student's `restroomPassState` is refused, so the card is gone at the next Home and so is "I'm back";
     - the teacher's `restroomPassState` and `listClassRestroomPasses` are refused too, so the teacher has no strip to press Back on.
   - **So today only the nightly job closes a pass that is out,** as "not marked back" (pinned with the switch off). It closes only requests from an earlier day, so the student stays "out" in the record until that night.
   - **Step 4 must close this gap.** It is now a named requirement in step 4's design (`2026-12-16-restroom-pass-district-design.md`, section 12, "R-CLOSE"): with the district's switch off, a teacher can still see and mark back students who are out, and nothing new can be asked or approved.
   - **For a district kept as a record, `--off` is refused today** when the district's pass settings hold any field besides `schoolsOn` and `keepRecords`. The message is "turning the pass off would lose them" (`setDistrictRestroomPass.test.mjs`). Those fields come from `--profile`, and nothing changes them, so such a district could not be turned off by any tool.
     - The rule is that **turning off must always work**. The script change that gives it is put to the lead, operator tool only.
     - The record's own check refuses a district that stores its pass settings with the switch off (`districtProfile.mjs`, design 6.2), so "keep the rules in the record" would need that rule changed. The alternative is to keep them byte-for-byte in the receipt, for `--on` to restore.
     - **Until that change is built and audited, the pilot is limited** to tx-desoto (on and off by a release) or to a record district with no district-wide rules set.
3. **Every district:** a Hosting release with `RESTROOM_PASS_MAY_ASK` false. No device asks again, and no file of the pass is fetched (pinned by the browser test).
4. **The records:** turning off deletes nothing. Records already written stay under the district's retention: the nightly job closes anything left open and deletes on the retention date. They are also removed with a student's deletion, and exported or deleted with the district. If you want them gone sooner, that is a deliberate deletion with its own yes, not part of turning off.
5. **Undoing the platform switches** (stamping, the claim check) is not part of the pass's way back. They serve other features and have their own designs.

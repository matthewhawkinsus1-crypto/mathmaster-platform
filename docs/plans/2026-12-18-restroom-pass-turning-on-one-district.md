# Restroom pass: what turning it on for one district would take

On paper only, for the owner. Nothing here is built, no switch is flipped, and nothing is deployed. It reads the design (`docs/plans/2026-12-16-restroom-pass-district-design.md`, sections 6, 9, 10, 12 and 13) against what the lane has built: steps 1 to 3, on the spine at `9d869dab1`.

## In short

- **Not yet possible.** The teacher's side (build step 4) is not built. Without it no teacher can turn a class on, see the line, approve, or press Back. The pass must not be turned on for anyone until step 4 is built, reviewed and on main.
- **After step 4, seven things happen in order** (below). Three are your yeses that touch the whole platform: stamping, the claim check, and the one release that lets browsers ask. Then the deploys, the district's switch, its schools, and one teacher turning on one class.
- **For tx-desoto, the district the program already knows,** the district's switch, schools, retention and district-wide limits are set in `functions/shared/districtProfileData.mjs`. They change only by a reviewed release, never by the operator script, which refuses that district by design.
- **The way back is one step at a time**, smallest first: the class, then the district, then the release. Turning the pass off never strands a student who is out: the closing actions keep working.

## 1. What must be on main and released first

| What | Where it stands | Needed because |
| --- | --- | --- |
| Steps 1 to 3: the switch and rules, the server (functions 1 to 10 and the nightly job), the student's card | On the spine (`9d869dab1`), not yet on main | The pass itself |
| **Step 4: the teacher's side.** The strip on every teacher screen, the line, Approve and Not now, Back, Give a pass, the chime, the class settings (on/off and limits), and the "no limits apply" mark | **Not built** | Without it a request can never be approved, and no class can be turned on (`restroomPassClassPolicies/{classId}.enabled` is set only by the teacher, through `saveRestroomPassClassPolicy`) |
| Cloud Functions deploy of the pass's functions and its nightly job (`tidyRestroomPasses`, 2:41 in Chicago) | Code only | Every action goes through them |
| Rules deploy (`firestore.rules`, the eight collections) and the indexes (`firestore.indexes.json`) | Files only, "live only at your deploy" | The student reads its own ticket and its class's line; the teacher reads open passes; the history queries need the indexes |
| **One Hosting release with `RESTROOM_PASS_MAY_ASK` true** in both starters (the student's in `WorkAtAGlance.jsx`, the teacher's from step 4, held equal by a test) | `false` | Until then no device asks the server. This is N14. |

The deploys can go out before any switch: with the district's switch off, the functions start nothing, and the rules grant nothing because no pass record exists.

**What the release costs (N14):** after it, every teacher's and student's Home, in every district, calls `restroomPassState` once after drawing. That includes districts with the pass off. A device keeps an "off" answer for an hour (pinned by a test), so it is about one small call per person per hour of use.

## 2. The switches, in order

Every one of these is off today. The pass is on for a class only when all of 1 to 4 below hold (`restroomPassOnForClass`; a test tries every combination).

| # | Switch | Who decides | How it changes | Release? |
| --- | --- | --- | --- | --- |
| 1 | `DISTRICT_TENANCY.stampNewWrites`: every new record carries its district | You (its own conditions, tenancy design) | Code constant | Yes (functions) |
| 2 | `DISTRICT_TENANCY.claimRequired`: no sign-in is assumed to be the current district's | You (N1) | Code constant | Yes (functions) |
| 3 | Deploys of section 1, and the one Hosting release with `RESTROOM_PASS_MAY_ASK` true | You (N14) | Deploy and release | Yes, once |
| 4 | The district's switch, `features.restroomPass` | You, on the district's written request | tx-desoto: `districtProfileData.mjs` (a reviewed release). A district kept as a record: `scripts/set-district-restroom-pass.mjs` (dry run, fingerprint, `--execute`, receipt), and that also needs `knownDistrictsFromRecords` on | tx-desoto: yes. A record district: no |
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

**A gap to know about:** the operator script changes only the switch, the entitlement, the schools and retention. For a district kept as a record, the district-wide rules in this table are set when its record is first written (`write-district-record.mjs --profile`), and no tool changes them afterwards. For tx-desoto they are in `districtProfileData.mjs`, changed by a release. If a pilot needs to adjust them often, that is a later tool.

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

1. **One class:** the teacher turns it off. No new requests in that class; anyone out can still be marked back.
2. **The district:** switch 4 off, in the same place it was turned on. Starting anything is refused at once on the server.
   - **Closing actions keep working:** leave the line, "I'm back", Back, Clear, Not back yet. Their functions skip the district's switch (`restroomPassFunctions.js`), and step 2's test holds the same with stamping or the claim check off. So nobody is left "out".
   - **A student's card disappears at the next Home,** since the answer is "off", and the device keeps that answer an hour. So a student who was out when the switch went off no longer has the "I'm back" button. Their teacher presses **Back** on the strip, or the nightly job closes the pass as "not marked back".
   - A test with the district's switch itself off, as well as stamping and the claim check, would pin this. Worth adding before the pilot.
3. **Every district:** a Hosting release with `RESTROOM_PASS_MAY_ASK` false. No device asks again, and no file of the pass is fetched (pinned by the browser test).
4. **The records:** turning off deletes nothing. Records already written stay under the district's retention: the nightly job closes anything left open and deletes on the retention date. They are also removed with a student's deletion, and exported or deleted with the district. If you want them gone sooner, that is a deliberate deletion with its own yes, not part of turning off.
5. **Undoing the platform switches** (stamping, the claim check) is not part of the pass's way back. They serve other features and have their own designs.

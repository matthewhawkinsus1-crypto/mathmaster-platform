# Incident plan

*Version for the owner's reading, 23 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.*

**Not in force.** On 24 December 2026 the owner approved the 24-hour promise, weekends included, **but only once a backup person is named** [RECORD]. Until then nobody may promise it to a district. The plan starts when the backup is named and the owner fills the other blanks, dates it and signs a private copy. It is meant to replace `docs/security/policies/incident-response-DRAFT.md`, which has not been changed. The short version to print is [First 72 hours](incident-first-72-hours.md). Marks are explained in the [README](README.md).

**What changed from the older draft**

1. **The district hears within 24 hours of a suspicion**, not 72 hours after we are sure.
2. The first notice may be incomplete, and the plan says so.
3. It adds a stop on deletions, insurance, police requests and who tells families.
4. It has message templates.

## 1. Why we have this

If student or staff data may have been exposed, lost or changed, we stop the harm, tell the district fast and tell the truth, and keep a record.

## 2. What counts

| Word | Meaning | Example |
| --- | --- | --- |
| **Event** | Something odd. Nobody's data is known to be at risk. | A burst of failed sign-ins |
| **Incident** | Data may have been seen, copied, changed, lost or locked by someone or something that should not have | An account taken over; a mistake that showed one student another's record; a lost laptop that was signed in; a secret posted by accident |
| **Breach** | An incident where we have good reason to believe someone without permission got the data | A stranger downloaded grades |

**If unsure, treat it as an incident.** A page that will not load is not an incident unless data was lost or exposed.

## 3. How serious

| Level | Meaning | Start work within |
| --- | --- | --- |
| **1** | Student data may have left the district, or an administrator account may be taken over | 1 hour |
| **2** | The wrong person inside the district saw data, or data was lost | 4 hours |
| **3** | A weakness was found, with no sign it was used | 2 working days |

**Tell the district within 24 hours for levels 1 and 2.** For level 3, write it down and fix it. Move it up if any sign of use appears.

## 4. Who does what

| Role | Who | Job |
| --- | --- | --- |
| **Lead** | OWNER: name, phone | Decides the level, runs the work, speaks for the company |
| **Backup** | **[BLANK: backup person, not named yet]** Name and phone go in the private copy only | Does the same if the lead cannot be reached in 30 minutes |
| **Engineer** | OWNER: name, phone | Stops the harm, saves evidence, fixes |
| **District contact** | From each signed agreement | Gets the notice, decides what families are told |
| **Insurance** | OWNER: company, policy number, claims phone | Called early. A policy may set its own deadline or require its own experts [NOT VERIFIED: no policy exists yet] |
| **Lawyer** | OWNER: name, or "none chosen" | Called for level 1 if at all possible |

One person may hold several roles. **The backup must be a different person.**

**Anyone who notices something tells the lead at once**, by phone and then in writing. Reporting your own mistake is never punished.

## 5. What we do

**Step 1. Write it down.** Note the time you noticed, who noticed and what you saw. Keep the log outside MathMaster. Do not put student names in it unless needed.

**Step 2. Stop the harm.** Use the smallest step that works:

| Problem | Step | Backed by |
| --- | --- | --- |
| A teacher's account | Switch off the teacher's access. This disables the account and ends its sign-ins. | `setTeacherAccess`, `functions/accountsFunctions.js:2204` [CODE] |
| A student's account | Switch off the account, or reset the PIN | `setStudentAccountStatus` (`:2069`), `resetStudentPasscode` (`:626`) [CODE] |
| An administrator's or console account | Change the password, sign out everywhere, check the second step, and ask whoever runs that Google account to lock it | [NOT VERIFIED] |
| A leaked secret | Replace it in Google's Secret Manager and turn off the old one | [RECORD] |
| A faulty release | Go back, using the steps in that release's report | `scripts/release-firebase.mjs` [CODE] |
| A faulty feature | Switch it off. For most features the switch is part of the code, so it needs a release. | `functions/shared/districtProfileData.mjs` [CODE] |

**Then check that it worked.** Do not assume access ended the moment you switched it off.

**Step 3. Save the evidence.** Delete nothing. **Stop all planned deletions**, including one a district asked for, until the lead clears them in writing. Save the administrators' log, Google's server logs and the version that was running (`node scripts/release-firebase.mjs --whats-live`). Logs expire. How soon is OWNER: look up.

**Step 4. Work out what happened.** Whose data? Which kinds? How many students and staff? From when to when? Was it only possible, or did it happen? **We do not record ordinary viewing by the administrator account** [RECORD], so say "we cannot tell" when that is the truth.

**Step 5. Tell the district.** See section 6.

**Step 6. Fix it** through the normal tested release. If an emergency release skips a check, write down which check and why.

**Step 7. Look back within 10 working days.** Write one page: what happened, why, what we changed. Offer it to the district.

## 6. Telling people

**The rule, once the plan is in force: tell the district within 24 hours after we suspect or learn of it, weekends and holidays included. Do not wait until sure.** Call first for level 1, then write.

| Whose rule | What it says | Mark |
| --- | --- | --- |
| Texas agreement v1r6 | 72 hours from confirming it | [SOURCE] |
| Older Texas agreement v2.0 | 24 hours from reasonably suspecting it | [SOURCE] |
| Texas breach law | A company that keeps someone else's sensitive data must tell the owner "immediately after discovering the breach" | [SOURCE: Texas Business and Commerce Code §521.053(c)] |

**The first notice says**, as far as known: who we are and whom to call; what kinds of data; when it happened, or the range; what happened, in plain words; whether police asked us to wait; the date of the notice; what we have done; and when the next update comes. The notice lists in the Texas forms cover the core of this [SOURCE].

**Who tells whom**

| Who is told | Who tells them | Note |
| --- | --- | --- |
| The district | **We do** | Always |
| Families | **The district.** v1r6 gives the district this job. The older form has us help, including with notices to the people affected [SOURCE]. | State law has the district's cybersecurity coordinator notify parents when a reportable incident involves their child's information [SOURCE: Texas Education Code §11.175(f)] |
| The Texas Education Agency | **The district**, "as soon as practicable" | [SOURCE: §11.175(e)]. That law speaks of attacks on the district's own systems. Whether ours count is for the district to decide. |
| The Texas Attorney General | **Whoever has the legal duty to notify the people affected**, if 250 or more Texans are involved: "not later than the 30th day" after deciding a breach occurred | [SOURCE: §521.053(i)]. For district data I read this as the district's duty. **Agree in writing who files.** |
| Individuals, for sensitive data we own ourselves | **We do**, no later than the 60th day | [SOURCE: §521.053(b)] |
| Our insurance company | **We do**, on day one | Check the policy |
| Press and social media | **Nobody**, unless the lead and the district agree | |

**If police ask us to wait,** Texas law lets notice be delayed when police decide it would harm a criminal case [SOURCE: §521.053(d)]. Get the request in writing and note the time. Tell the district as soon as they allow it.

**If police or a government office asks us for student data,** that is a different matter. Do not hand it over on a phone call. Send them to the district and tell the district within one business day, unless the law forbids it. The older Texas form asks for exactly that [SOURCE].

**If the problem is at Google or an AI company,** our clock starts when **we** hear of it. Tell the district then. Do not wait for the company's full report.

## 7. Messages to copy

**First notice to a district**

> Subject: Security notice from MathMaster, OWNER: date
>
> We are writing because information from your district **may have been** exposed. We learned of this on [date and time].
>
> **What we know:** [two or three plain sentences]
> **When it happened:** [date, range, or "not yet known"]
> **What kinds of information:** [for example, names and assignment scores]
> **How many people:** [number, or "still counting"]
> **What we have done:** [for example, switched off the account at 3:10 pm]
> **What we do not know yet:** [list]
> **Did police ask us to delay this notice?** [yes or no]
>
> We will write again by [date and time, within 24 hours], even if there is nothing new. Please call [name] at [phone]. You decide what families are told, and we will help.

**Update**

> Since our last message at [time]: [what is new]. [What we were wrong about, if anything.] Next update by [time].

**Closing**

> This incident is closed as of [date]. What happened: [ ]. Why: [ ]. Who was affected: [ ]. What we changed so it does not happen again: [ ]. A one-page review is attached.

**Never write:** "no data was accessed", unless we have proof; "out of an abundance of caution"; or a guess about who did it.

## 8. What works today, and what does not

| Item | Today | Mark |
| --- | --- | --- |
| Administrator changes are logged, and no browser can alter that log | Yes (`functions/functionsCommon.js:674`, `firestore.rules:2766`) | [CODE] |
| Each release can be traced and has steps to go back | Yes, though a report may say a step is not available | [CODE] |
| The database can go back to any point in the last 7 days | On, by the 12 December record | [RECORD] |
| Automatic alerts | **None.** A person has to notice. | [RECORD] |
| A practised restore | **None on record** | [RECORD] |
| Someone on call at night and on weekends | **None on record** | [RECORD] |
| Cyber insurance | **None on record** | [RECORD] |

**So the 24 hours start when a person notices, and that could be late.** Two or three alerts by email to the lead would help most.

## 9. Practice

Once a year, and once **before the first signature**, spend one hour on a made-up case. Suggested first case: *"A teacher's laptop was stolen on Friday night. It was signed in."* Save the notes and the date.

## 10. For the owner

- [ ] Names, phones and backup filled in, in a private copy
- [x] The 24-hour promise, weekends included: approved 24 December 2026, once a backup person is named
- [ ] Backup person named: **[BLANK: backup person, not named yet]**
- [ ] How long the logs last is written in step 3
- [ ] The insurance line filled in, or marked "none"
- [ ] One practice done

Adopted by OWNER: name, on OWNER: date. Review again by OWNER: one year later.

**What I could not verify:** the console settings, who holds access, and how fast a switched-off account stops working on the live site.

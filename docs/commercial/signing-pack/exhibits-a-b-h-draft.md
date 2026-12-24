# Exhibits A, B and H: fill-in drafts

*Draft, 23 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.*

**How to use this page.** When a district sends its form, copy these words into its boxes. They are our own words. The form's own text is not copied here. **Blanks are marked OWNER. Fill them in a private copy, never in this public repository.** Marks are explained in the [README](README.md).

**Check three things on the day you sign.** Is every switched-on feature listed? Is every company that receives data listed? Is every exception still true?

---

## Exhibit A: What we provide

> **Provider:** OWNER: company's full legal name and address
> **Service contract:** OWNER: title and date
> **Contact for notices, privacy and security:** OWNER: name, title, email, phone. **Backup:** [BLANK: backup person, not named yet]
>
> **The service.** MathMaster is a website for secondary mathematics. Students use it for assigned lessons, practice, tests and class games. Teachers use it to assign work, see results and support students.
>
> **Always included**
> 1. Student and teacher sign-in, classes and rosters.
> 2. Assignments, practice, quizzes, tests and secure exams, with automatic grading.
> 3. A personal practice path that chooses skills from the student's own work.
> 4. Class games. Students appear under made-up names unless the teacher chooses otherwise.
> 5. Grades, mastery reports, points and rewards.
> 6. Learning supports and accommodations that the District's staff enter.
> 7. Student questions to the teacher, and the teacher's records of contact with families.
>
> **Only if the District turns it on** (OWNER: tick with the District)
> - [ ] Google Classroom: post work, read class lists, return grades
> - [ ] District gradebook: send scores, read attendance and averages
> - [ ] Family messages through the District's messaging system
> - [ ] Failing-grade notices
> - [ ] Classroom conduct tracker and the District's own conduct form
> - [ ] AI help for teachers who write or repair lessons. Students do not use it.
>
> **Data sent to the District's own systems** goes there because the District's staff or settings direct it. Those copies are the District's.
>
> **Not provided:** parent accounts, voice or camera recording, advertising.

**What backs this up**

| Statement | Mark |
| --- | --- |
| The optional features match the switches in `functions/shared/districtFeatures.mjs`. One left out counts as off. | [CODE] |
| Two more switches exist, for test item analysis and for student goals. Both are off for every district. Add them here before turning either on. | [CODE] |
| "Create from my lesson" (AI) has its own switch, off for every district (`functions/shared/districtServerFeatures.mjs`). Add it before turning it on. | [CODE] |
| No advertising or tracking service is reached (`tests/platform/outboundServices.test.mjs`). | [CODE] |
| Game names are made up by default. No voice or camera is recorded. | [RECORD] |
| Which features one district really uses | OWNER |

---

## Exhibit B: What data we hold

**R** = the service cannot work without it. **O** = only if the District uses that feature. **No** = not collected by design.

| Kind of data | Mark | What to write | Backed by |
| --- | --- | --- | --- |
| Device and technical data | R | Sign-in session data kept in the browser; a device identifier; connection health in class games. Google's servers may log internet addresses. | [CODE] for the first three. Internet addresses: [NOT VERIFIED] |
| Use of the service | R | Work done, attempts, time and activity | [CODE] |
| Test and quiz results | R | Answers, scores and test session records | [CODE] |
| Outside standardized test scores | No | Not listed in the data map. OWNER to confirm nobody enters them. | [CODE] |
| Teacher observations | O | Notes on support and progress | [CODE] |
| Attendance | O | Absence dates, for deadlines and support | [CODE] |
| Messages | O | Student questions and teacher answers; records of family contact; messages to families | [CODE] |
| Conduct | O | Type, time and detail of a classroom violation | [CODE] |
| Birth date, birthplace, gender, ethnicity | No | No field found | [CODE] |
| Language | O | Home or translation language in a support plan | [CODE] |
| Enrollment | R | Class, period and teacher. Grade level: OWNER to confirm | [CODE]; grade level [NOT VERIFIED] |
| Parent name and contact details | O | Only what a teacher types in a contact note. The service is not meant to store a family email address. | [RECORD] |
| Special programs and supports | O | **IEP, 504 and language supports, accommodations, and evidence that they were given** | [CODE] |
| Medical or health records | No | No field found. Staff should not type health details in notes. | [CODE] |
| Income, housing, transportation | No | No field found | [CODE] |
| Student email | O | School Google address, if the student signs in with Google | [CODE] |
| Student ID numbers | R | District number, and the service's own number | [CODE] |
| Sign-in name and PIN | O | The PIN is kept only as a one-way scrambled value | [CODE] |
| Student name | R | First and last | [CODE] |
| Student work | R | Answers, drafts, scratch work, and a live picture of work a teacher shows to the class. That picture is deleted on a schedule. | [CODE] |
| Course grades | R | Scores, and averages if the gradebook link is on | [CODE] |
| Fingerprints, face or voice | No | None collected | [RECORD] |
| **Staff data** | R | Teacher name, work email, sign-in records, notes and actions; a Google Classroom permission if that link is on | [CODE] |

**Two warnings**

1. **Do not leave out the supports row.** It is the most sensitive data we hold. Because it can describe a disability, a leak of it may also count as "sensitive personal information" under Texas breach law, which covers information about "the physical or mental health or condition of the individual" [SOURCE: Texas Business and Commerce Code §521.002]. That it reaches a support plan is my reasoning, not settled.
2. **"No field found" is not "never present".** A teacher can type anything into a note.

The full list, collection by collection, is `docs/commercial/data-map.md`. A test keeps it in step with the code (`tests/platform/districtDataMap.test.mjs`) [CODE].

---

## Exhibit F, if the form has one: Security and companies used

> **Security framework:** CIS Controls, Implementation Group 1. OWNER: confirm. See the attached self-assessment.
> **Security contact:** OWNER

| Company | What it does | What it receives |
| --- | --- | --- |
| Google (Firebase and Google Cloud) | Stores the data, runs the service, sign-in | All data in the service |
| OWNER: the AI company really switched on that day, **only if AI help is on** | Helps teachers write and repair lessons | The lesson, the question and what the teacher types. The program adds no student records. |

Today teacher help uses OpenAI. The one tool that used Google's Gemini has two locks, both off on `main` [CODE]. Whether that version is live is [NOT VERIFIED]. Anthropic is planned and must not be listed until it is live [RECORD].

---

## Exhibit H: Special terms to ask for

**Asking for any of these cancels the open offer to other districts (Exhibit E)** [SOURCE: Texas Exhibit G, item 7]. We already plan to leave Exhibit E unsigned.

**If the District says no, do not sign a sentence that is untrue.** Fix the gap first, or walk away.

### Ask for these first

**H-1. A limit on breach costs**

> The Provider's responsibility for the District's costs from a security breach applies to breaches the Provider or its subcontractors cause. It is limited to OWNER: amount, which will not be less than the limits of the insurance the Provider carries. The Provider will keep that insurance during the agreement and will show proof on request.

*Why:* the Texas terms have no limit. One signed Texas agreement I read accepted a change like this [SOURCE]. *Do not send it until the insurance exists.*
*If refused:* ask that the limit apply to everything except a breach we cause on purpose or through gross carelessness.

**H-2. The security framework, with its exceptions**

> The Provider has chosen the CIS Controls, Implementation Group 1, as its framework. It does not yet meet every step. The attached self-assessment, dated OWNER: date, lists what is met, partly met and not met, with a target date for each open item. The Provider will send an updated version every year and after any breach.

*Why:* the form lets us list exceptions here, and says they must be listed [SOURCE].
*If refused:* ask which framework they need and what they accept as proof.

**H-3. Backups and how deletion works**

> The Provider deletes the District's data only after the District confirms in writing that it has any copy it wants and that the data may be destroyed. Backup copies made by the Provider expire within OWNER: number of days after that. The Provider's storage company may keep remaining copies in its own systems for up to 180 days under its published terms. The Provider then sends a written statement of what was deleted and when. That statement covers the Provider's own systems and describes these two waiting periods.

*Why:* it keeps the deletion certificate true. The number must be looked up, not guessed. The 180 days comes from [page 09](../legal-research/09-ai-companies-and-google.md) [RECORD].

### Ask for these if they are still true on signing day

**H-4. Daily backups.** *Delete this item once daily backups are on.*

> The Provider can restore the database to any point in the last seven days. This replaces the requirement for a separate daily backup copy until OWNER: date.

*Why:* the older Texas form asks for daily copies [SOURCE]. Seven-day recovery is on by the last record, 12 December [RECORD].

**H-5. Breach notice. OPEN: do not send yet.** It waits on one blank: **[BLANK: backup person, not named yet]**

> The Provider will tell the District within 24 hours after it suspects or learns of a breach of the District's data, weekends and holidays included. The first notice may be incomplete. The Provider will add facts as it learns them.

*Why:* this meets both Texas forms, and it is honest that early facts are thin. The owner approved this promise on 24 December 2026, but only once a backup person is named [RECORD]. Remove the OPEN note when that is done.

**H-6. AI**

> AI help for teachers is off unless the District turns it on. The Provider's program does not add student records to what it sends. It cannot stop a teacher from typing a student's name, and the District will tell its staff not to. The Provider will tell the District before it adds or changes an AI company.

**H-7. Adding features and companies**

> The Provider may add a feature or a company that receives District data by sending the District an updated Exhibit A, B or F. The change takes effect 30 days later unless the District objects in writing.

*Why:* without this, each change needs a new signature. The national form has a similar 30-day step [SOURCE].

**H-8. Checks on people.** *Delete this once every check is done.*

> Everyone with access to the District's data, including the owner, will sign a confidentiality agreement and pass a criminal background check by OWNER: date.

### Do not ask for

- A longer breach clock than the form gives. It looks bad and may conflict with Texas law, which says "immediately" [SOURCE].
- A right to use student data to build other products.
- Silence as permission to delete.

---

## Before these go to a district

- [ ] Every OWNER blank filled, in a private copy
- [ ] Exhibit B checked against what teachers really enter
- [ ] The company list matches what is switched on that day
- [ ] Every "still true" item in Exhibit H re-checked
- [ ] The district's form compared line by line with the [clause map](../legal-research/19-district-agreement-clause-map.md)
- [ ] The breach-cost clause and the insurance policy read side by side, by a licensed attorney if you buy only one hour of one

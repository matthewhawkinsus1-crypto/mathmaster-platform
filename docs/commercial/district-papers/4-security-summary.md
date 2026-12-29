# MathMaster: security on one page

> **DRAFT for the owner, 29 December 2026. Not approved to send.** Places marked **[OWNER]** are open.

**In short:** student records are behind a sign-in, checked twice, and kept by Google. MathMaster is a small company: it has no outside security test, no incident plan in force and no practised restore yet.

## In place today

- **Sign-in.** Teachers use Google, or an email and password, and must be on an approved list. Students use a school Google account, or an ID and a PIN. PINs are stored only as a scrambled value. Eight wrong tries lock that ID for ten minutes.
- **Who sees what.** The database's own rules and the server each check the person. A student opens only their own record. A teacher opens the records of students they teach now.
- **Tests.** Secure tests are given and graded by the server, and their answer keys are not sent to a student.
- **Keys.** The service's secret keys are held in Google's secret store and not in the code.
- **Changes.** Every change must pass automated tests before it is merged. A release is refused if its tests have not passed, unless the owner overrides it, and each release carries a label saying which version it is.
- **Records of actions.** Administrator actions such as changing a teacher's access or deleting a student are written to a log no browser can read or change.
- **No trackers.** There is no advertising, analytics or tracking service.
- **Hosting.** Google runs the computers and buildings. Google states that it encrypts data in transit and at rest.

## Not in place yet

| Gap | Today |
| --- | --- |
| Several districts kept fully apart | **Partly.** New records and sign-ins now carry their district. The final check that refuses another district's records is built and is a setting of its own **[OWNER: is it on?]** |
| An administrator for each district | Built and switched off. One MathMaster administrator account can open every record, and opening one is not logged |
| Our own two-step sign-in rule | None. A district's Google rules apply to its Google accounts |
| Teachers' Google Classroom permissions | Only the server can read them. A second layer of encryption is built and switched off |
| Backups | Last recorded 12 December: the database can go back 7 days; daily copies are off **[OWNER: confirm]**. No restore has been practised on record |
| Incident plan | Drafted, not in force **[OWNER: name a backup person]** |
| Outside security test, SOC 2 report | None |
| Cyber insurance | None on record **[OWNER]** |
| Software parts with known faults | Checked every night. On 29 December one high-rated notice was open in the server code, in a part called `node-forge`; an update exists and is not yet applied |

**To report a security problem:** **[OWNER: a named contact and an address read every day]**

*A longer overview is available. We will answer a district's own questionnaire, with "no" where the answer is no.*

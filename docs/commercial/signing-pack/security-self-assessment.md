# Security self-assessment

*Draft, 23 December 2026. Written by an AI assistant that is not a lawyer or a security auditor. This is not legal advice, and it is not an audit.*

**Measured against:** the CIS Controls, version 8, Implementation Group 1, the basic set meant for every organization. Marks are explained in the [README](README.md).

## Result

| Answer | Steps |
| --- | --- |
| **Met** | 1 |
| **Partly** | 20 |
| **Not met** | 9 |
| **No record** | 26 |
| **Not applicable** | 2 |
| **All** | 58 |

- **"No record" does not mean it is not done.** Most of these rows are about computers and training. You may already do many of them. Each needs a look and a dated note.
- **Cheapest wins:** one hour of training answers 9 rows. One checklist per computer answers about 10. The two consoles answer about 5.
- **The hard ones are already decided** and not yet done: the company's administrator account, recorded staff access and daily backups.

**A district can be shown this page once you have checked it.** It should say what is true on that day. Change a row when the fact changes, and not before.

## About the source

- **What I read:** the publisher's own assessment text for version 8, in its public GitHub repository `CISecurity/controlsassessmentspecification`, commit `4df1f96` (April 2025). The publisher says that copy is archived. [SOURCE]
- **What I could not open:** the publisher's website, which this session's network blocks. A version 8.1 exists, as I recall, and I have not read it. **[NOT VERIFIED] Compare the numbers with the current version before signing.**
- **The count.** That text marks 58 steps as Group 1. From memory, the usual count is 56. The extra two may be 14.9 and 17.9. I kept them. [NOT VERIFIED]
- **The wording is mine and is shortened.** The official text is longer, and it decides.
- **Terms of use.** The publisher sets terms for using its Controls. I could not open them. Read them before publishing this page as a sales document. [NOT VERIFIED]

## Every step

### Devices and software

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 1.1 | Keep a list of every device used for the work | **No record** | No list of company computers or phones. [RECORD] | List each device, its owner and whether it is locked and encrypted |
| 1.2 | Have a way to deal with unknown devices | **No record** | [NOT VERIFIED] | Decide: only listed devices may sign in to the consoles |
| 2.1 | Keep a list of the software in use | **Partly** | Every outside package in the product is pinned in the lock files. [CODE] No list for staff computers. [RECORD] | Add the main programs to the device list |
| 2.2 | Use only software that is still supported | **Partly** | A nightly job checks packages for published problems (`.github/workflows/dependency-advisories-nightly.yml`). [CODE] It does not check end of support. | Look once a month and note the date |
| 2.3 | Remove or excuse software that is not approved | **Partly** | A test fails when the product reaches an undeclared outside service (`tests/platform/outboundServices.test.mjs`). [CODE] Nothing covers staff computers. | One line in the acceptable-use policy |

### Data

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 3.1 | Have a written process for handling data | **Partly** | Retention, access and acceptable-use policies exist as drafts, not in force (`docs/security/policies/`). [RECORD] | Adopt them |
| 3.2 | Keep a list of the data held | **Met** | `docs/commercial/data-map.md`, kept in step by `tests/platform/districtDataMap.test.mjs`. [CODE] | Read it once a year |
| 3.3 | Give people only the data they need | **Partly** | Database rules limit a teacher to their own students and refuse anything not named (`firestore.rules:174`, `:2850`). [CODE] One administrator account can read everything. [RECORD] | Time-limited, recorded staff access, as already decided |
| 3.4 | Keep data only as long as the rules say | **Partly** | Some records expire by schedule, such as live class pictures and old questions to teachers. [CODE] Most student records have no end date during a contract. [RECORD] | Set a time limit for students who have left |
| 3.5 | Dispose of data safely | **Partly** | Tools delete one student, or a whole district, and are tested. [CODE] The district tools have never been used on real data. [RECORD] | Rehearse once on a safe copy |
| 3.6 | Encrypt laptops and phones | **No record** | [NOT VERIFIED] | Turn it on and save a dated screenshot |

### Safe setup

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 4.1 | Have a standard safe setup for devices and software | **Partly** | Rules, server settings and releases are kept in the repository and tested. [CODE] No standard for staff devices. [RECORD] | Half a page: lock, encryption, updates |
| 4.2 | Have a standard safe setup for network equipment | **No record** | The product has no network equipment of its own. [RECORD] The office or home router is not recorded. | Change its default password and update it |
| 4.3 | Lock screens after a short time | **No record** | [NOT VERIFIED] | Set 15 minutes or less on computers and 2 on phones |
| 4.4 | Run a firewall on servers | **Not applicable** | There are no servers of our own. Google runs them. [RECORD] | Keep Google's current security report on file |
| 4.5 | Run a firewall on staff computers | **No record** | [NOT VERIFIED] | Turn on the built-in one |
| 4.6 | Manage systems in a safe, tracked way | **Partly** | Code, rules and releases are tracked, and each release records its commit (`scripts/release-firebase.mjs`). [CODE] Backups and some other settings live only in the console. [RECORD] | Record console settings with a date |
| 4.7 | Deal with default accounts | **No record** | [NOT VERIFIED] | Review Google Cloud's default accounts with an engineer |

### Accounts and access

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 5.1 | Keep a list of all accounts and check it every quarter | **Partly** | Teacher and student accounts are listed for the administrator (`listSignInAccess`, `functions/accountsFunctions.js:790`). [CODE] No list of who can reach the consoles or the code. [RECORD] | Write that list; put a quarterly check in the calendar |
| 5.2 | Use a different, strong password for every account | **Partly** | Student PINs are 4 to 8 digits, kept as one-way values, with a lock after wrong tries (`functions/lib/auth.js`). [CODE] That is shorter than this step's own example of 8 characters. Staff passwords are not recorded. | Use a password manager; explain the PIN choice in Exhibit H if asked |
| 5.3 | Turn off accounts unused for 45 days | **Not met** | No automatic step found in the server code. The last sign-in time is stored. [CODE] | Check by hand each quarter. Summer needs its own rule. |
| 5.4 | Keep administrator power on a separate account | **Not met** | One administrator account, in a district's own system. [RECORD] | The company account with a security key, as already decided |
| 6.1 | Have a set way to give access | **Partly** | Only the administrator can add a teacher, and it is logged (`setTeacherAccess`). [CODE] Nothing written for company staff. [RECORD] | A five-line checklist |
| 6.2 | Have a set way to remove access | **Partly** | Removing a teacher disables the account and ends its sign-ins (`functions/accountsFunctions.js:2204`). [CODE] Nothing written for company staff. [RECORD] | The same checklist, done the day someone leaves |
| 6.3 | Ask for a second step at sign-in | **Not met** | The product does not require one. Google sign-in follows the district's own rule. [RECORD] | Require it for administrators first |
| 6.4 | Ask for a second step to reach the network from outside | **Not applicable** | There is no company network to reach. [RECORD] | None |
| 6.5 | Ask for a second step for administrator access | **No record** | Whether each console and code account has it is not written down. [RECORD] | Check each account and save a dated screenshot |

### Weaknesses and updates

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 7.1 | Have a written process for finding weaknesses | **Partly** | The nightly check runs. [CODE] No written process. [RECORD] | Half a page: what runs, who reads it, how fast we act |
| 7.2 | Have a written process for fixing them, reviewed monthly | **Partly** | The nightly count may only go down (`scripts/dependency-advisories-baseline.json`). [CODE] No monthly review on record. | Set fix times by seriousness |
| 7.3 | Update operating systems automatically | **No record** | Google does this for the servers. [RECORD] Staff computers are not recorded. | Turn on automatic updates |
| 7.4 | Update applications automatically | **Not met** | No automatic package updates found in the repository settings. Updates are made by hand and tested. [CODE] | Keep the tests as the gate; set a monthly date |

### Logs

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 8.1 | Have a written process for logs | **Not met** | None on record. [RECORD] | Half a page: what is logged, who reads it, how long it is kept |
| 8.2 | Collect logs | **Partly** | Administrator changes are logged and closed to browsers (`firestore.rules:2766`). [CODE] Server logs go to Google. Ordinary viewing is not logged. [RECORD] | Log who enters a district, as already decided |
| 8.3 | Have enough room for the logs | **No record** | How long Google keeps ours is not written down. [RECORD] | Look it up and write it down |

### Browsers, email and malware

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 9.1 | Use only supported browsers and email programs | **No record** | [NOT VERIFIED] | One line in the acceptable-use policy |
| 9.2 | Block known bad web addresses | **No record** | [NOT VERIFIED] | Use a filtering service on each device |
| 10.1 | Run anti-malware on every device | **No record** | [NOT VERIFIED] | Confirm the built-in tool is on |
| 10.2 | Keep it updated automatically | **No record** | [NOT VERIFIED] | Confirm, with a dated screenshot |
| 10.3 | Stop USB drives from starting programs by themselves | **No record** | [NOT VERIFIED] | Turn the setting off |

### Backups and recovery

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 11.1 | Have a written recovery process | **Not met** | Going back a release is written down. [CODE] Restoring data is not. [RECORD] | One page: who, how, in what order |
| 11.2 | Back up automatically, at least weekly | **Partly** | The database can go back to any point in the last 7 days. Scheduled backups are off, by the 12 December record. [RECORD] | Turn on the 14-day daily backups already accepted |
| 11.3 | Protect backups as well as the live data | **No record** | Who can reach or delete backups is not written down. | List them; keep the list short |
| 11.4 | Keep a separate copy that one mistake cannot destroy | **Not met** | None on record. [RECORD] | Decide where a separate copy would live |

### Network

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 12.1 | Keep network equipment up to date | **No record** | Google runs the product's network. [RECORD] The office or home router is not recorded. | Turn on its automatic updates |

### Training

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 14.1 | Train people when they start and every year | **No record** | None on record. [RECORD] | One hour a year, with a dated sign-off |
| 14.2 | Train: tricks and fake messages | **No record** | As 14.1 | Same hour |
| 14.3 | Train: passwords and second steps | **No record** | As 14.1 | Same hour |
| 14.4 | Train: handling and deleting student data | **No record** | As 14.1 | Same hour. Use the acceptable-use draft. |
| 14.5 | Train: sharing data by accident | **No record** | As 14.1 | Same hour. Include screenshots and email. |
| 14.6 | Train: spotting and reporting an incident | **No record** | As 14.1 | Same hour. Use the incident plan. |
| 14.7 | Train: noticing missed updates | **No record** | As 14.1 | Same hour |
| 14.8 | Train: unsafe networks | **No record** | As 14.1 | Same hour |
| 14.9 | Train: skills for each person's job | **No record** | As 14.1 | A safe-coding course for whoever writes code |

### Companies we rely on

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 15.1 | Keep a list of the companies we rely on | **Partly** | The list exists and a test guards it (`docs/commercial/subprocessors-and-data-flows.md`). [CODE] No contact for each company, and the lesson import is missing from it. [RECORD] | Add a contact, the terms and the lesson import |

### Incidents

| Step | What it asks | Today | What shows it | Next step |
| --- | --- | --- | --- | --- |
| 17.1 | Name one person and a backup for incidents | **Not met** | No names. [RECORD] | Owner item 1 |
| 17.2 | Keep a list of who to call | **Not met** | None on record. [RECORD] | Fill in the [first 72 hours](incident-first-72-hours.md) |
| 17.3 | Give people a clear way to report an incident | **Partly** | Written in the draft plan, not in force. [RECORD] | Adopt the [incident plan](incident-plan.md) |
| 17.9 | Say what counts as an incident | **Partly** | Written in the draft plan, not in force. [RECORD] | Adopt the plan |

## What to fix first

1. **Names:** 17.1 and 17.2. Minutes, and they unblock the agreement.
2. **Second step at sign-in** for every administrator, console and code account: 6.5.
3. **Backups:** 11.1 and 11.2. Turn on daily copies and practise one restore.
4. **Computers:** 1.1, 3.6, 4.3, 4.5, 7.3, 9.1, 9.2 and 10.1 to 10.3. One sitting per computer.
5. **Training:** 14.1 to 14.9. One hour, one dated sheet.
6. **Lists:** 5.1 and 8.3. Who can reach what, and how long logs last.
7. **Adopt the drafts:** 3.1, 17.3 and 17.9.

## For the owner

- [ ] Each "No record" row checked, and changed only if true
- [ ] A dated folder of proof kept **outside** this public repository
- [ ] A target date beside every "Partly" and "Not met", in the private copy

Checked by OWNER: name, on OWNER: date. Next check by OWNER: one year later.

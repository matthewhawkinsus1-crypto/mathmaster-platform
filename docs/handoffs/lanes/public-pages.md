# Public pages: Privacy, Terms and Contact

**These pages are DRAFTS. The owner does his own legal review. No sentence here is approved, and nothing is published.**
Every sentence on the three pages is in the table below with where the repository states it, marked "owner must read". A blank reads `[TO BE DECIDED BY THE OWNER]`. The lane is not a lawyer and wrote no legal text of its own.

Lane `claude/lane-public-pages`, 22 December 2026, on `main` `32a5b9bb4`. Nothing here is merged or deployed. No pull request is open.

## The blanks, for the owner

There are 15. Each is drawn on its page as `[TO BE DECIDED BY THE OWNER]`. The lane found no source for any of them, so none is filled.

| Id | Page | What is blank |
| --- | --- | --- |
| P-15 | Privacy | Sale of student information |
| P-19 | Privacy | The people who run MathMaster |
| P-26 | Privacy | Where the records are stored |
| P-34 | Privacy | The AI companies MathMaster uses |
| P-38 | Privacy | How long records are kept |
| T-02 | Terms | The agreement between a school district and the company |
| T-06 | Terms | Rules for acceptable use |
| T-15 | Terms | Fees and payment |
| T-16 | Terms | Warranties and limits of liability |
| T-17 | Terms | Ending use of MathMaster |
| T-18 | Terms | The law that governs these terms |
| T-19 | Terms | How these terms change |
| T-20 | Terms | The date these terms take effect |
| C-02 | Contact | Business address |
| C-03 | Contact | How to contact the company |

C-03, the contact method, is blank on the integrator's instruction: no email address of any person, the company name only.

## Changed after audit six

Audit six's verdict on the first cut was TAKE WITH CHANGES, with five things owed. All five are in this cut.

1. A new test, `publicPagesReady.test.mjs`, fails when the switch is on while a page is a draft or a sentence is a blank. The words test now lets a filled, approved page stand.
2. T-03 says teachers can also sign in with an email and password.
3. P-22 names its two exceptions, and a new sentence, P-49, describes Student Spotlight.
4. P-31 no longer says teachers are told not to type student information. No screen tells them. It is a polish note now.
5. P-20 is worded to today's `main`. The stronger sentence is listed as a row to change when three patches land.

There are 75 sentences now, and still 15 blanks.

## Why

The product has no Privacy, Terms or Contact page, so nothing can link to one. A visiting instructional coordinator or IT director looks for them first, before any account. The polish walk asked for the links and found no page to point at.

## What was built

One switch, `PUBLIC_PAGES`, **off**. It is in `src/platform/publicPages/publicPagesSwitch.js`.

With the switch on:

- `/privacy`, `/terms` and `/contact` each open a plain page. They open signed out and signed in.
- The page is fetched when someone opens it. It reads no student data. Signed out it calls no server. Signed in, the app's ordinary sign-in check still runs around it, which for a teacher asks the server for their role.
- The sign-in page shows three links under the form: Privacy, Terms, Contact.
- The foot of a student's Home, Grades and Assignments shows the same three links above the build stamp. Each opens in a new tab, so the student's work stays open, and the link says so to a screen reader.
- Every page shows "Draft. These words have not been approved for publication." at the top until the owner approves its words.

With the switch off, which is how it ships:

- No address, no link and no page exists. `/privacy` does what it does today: sign-in for a signed-out visitor, and Home with "That page is not in MathMaster" for someone signed in.
- The built app is byte for byte `main`'s (see "Checks").

The switch is turned on by changing `false` to `true` in that one file, in a release. Before that, the owner reads the table, fills the blanks, and approves each page: its `status` in `src/app/public/publicPageWords.js` becomes `'approved'` and each of its rows here reads "owner approved". The draft notice is drawn for any page that is not approved.

**A test stops the switch going on early.** `tests/platform/publicPagesReady.test.mjs` fails when the switch is on while any page is a draft or any sentence is a blank. It names each one.

## Every sentence, for the owner

**How to read the source.** A source is a file and a line. Sources with no mark are on `main` at `32a5b9bb4`. A source marked (B) is on the branch `origin/claude/district-platform-phase2` at `4cf7b6329`, which holds the legal research and the owner's newer decisions; it is not on `main` yet.

**What a source proves.** It shows that a document in this repository already says the sentence, or says it in nearly the same words. It does not show that the sentence is true on the live system, or that it is lawful to publish. Two kinds of source need more care:

- `privacy-at-a-glance-draft.md` is itself a draft "for the owner and counsel to review".
- `legal-research/…` was written by an AI assistant that is not a lawyer. It proposes wording; none of it has been applied or approved.

Where the legal research says a sentence of the older draft should not be used as written, this lane used the corrected wording, or a blank.

### Privacy

| Id | Sentence | Source | For the owner |
| --- | --- | --- | --- |
| P-01 | MathMaster is a math practice and testing website that schools use. | `docs/commercial/privacy-at-a-glance-draft.md:12` | owner must read |
| P-02 | A student's teacher assigns the work and sees the results. | `docs/commercial/privacy-at-a-glance-draft.md:12` | owner must read |
| P-03 | Name, school ID number, class and teacher. | `docs/commercial/privacy-at-a-glance-draft.md:16` | owner must read |
| P-04 | The math work a student does: answers, steps, handwritten or drawn scratch work, attempts, time spent on a question, scores and grades. | `docs/commercial/privacy-at-a-glance-draft.md:17`; `docs/commercial/legal-research/wording-changes.md:43-47` (B) | owner must read |
| P-05 | If the school has entered them: learning supports the student receives on the platform, such as extra time, read-aloud or a home language. | `docs/commercial/privacy-at-a-glance-draft.md:18` | owner must read |
| P-06 | If the student's teacher uses these features: attendance the teacher has posted in the school's gradebook, classroom conduct notes, and a record that a message was sent to the family. | `docs/commercial/privacy-at-a-glance-draft.md:19` | owner must read |
| P-07 | If a student signs in with a school Google account: that account's email address. | `docs/commercial/privacy-at-a-glance-draft.md:20` | owner must read |
| P-08 | If a student signs in with an ID and PIN: the PIN is stored in a scrambled form that cannot be read back. | `docs/commercial/privacy-at-a-glance-draft.md:20`; `docs/commercial/2026-12-11-site-claims-ledger.md:96` | owner must read |
| P-09 | No home address, no photos of the student, no location, no payment details. | `docs/commercial/privacy-at-a-glance-draft.md:22`; `docs/commercial/legal-research/wording-changes.md:49-53` (B) | owner must read |
| P-10 | MathMaster does not collect fingerprints, face scans or voice recordings. | `docs/commercial/legal-research/wording-changes.md:49-53` (B) | owner must read |
| P-11 | During class a teacher may briefly see the question a student is working on and the student's work on it. | `docs/commercial/legal-research/wording-changes.md:55-59` (B) | owner must read |
| P-12 | That view is not a picture or video of the student or their device, and it is removed automatically soon after it ends. | `docs/commercial/legal-research/wording-changes.md:55-59` (B) | owner must read |
| P-13 | MathMaster shows no advertising. | `docs/commercial/privacy-at-a-glance-draft.md:27`; `docs/commercial/2026-12-11-site-claims-ledger.md:93` | owner must read |
| P-14 | There is no advertising or tracking code in MathMaster. | `docs/commercial/2026-12-11-site-claims-ledger.md:93`; `docs/commercial/privacy-at-a-glance-draft.md:28` | owner must read |
| P-15 | Sale of student information: [TO BE DECIDED BY THE OWNER] | No source. `docs/commercial/2026-12-11-site-claims-ledger.md:93` says the code cannot show it and it is the contract's promise to make | owner must read and decide |
| P-16 | The student. | `docs/commercial/privacy-at-a-glance-draft.md:33` | owner must read |
| P-17 | The student's math teacher or teachers. | `docs/commercial/privacy-at-a-glance-draft.md:34` | owner must read |
| P-18 | The school district's MathMaster administrator. | `docs/commercial/privacy-at-a-glance-draft.md:35` | owner must read |
| P-19 | The people who run MathMaster: [TO BE DECIDED BY THE OWNER] | No source. `docs/commercial/privacy-at-a-glance-draft.md:36` asks the owner to say who | owner must read and decide |
| P-20 | A student's work, grades, supports and history are shared with the student's teacher or teachers of record. | `docs/commercial/2026-12-11-site-claims-ledger.md:95` ("Student records are scoped to the teacher of record") | owner must read. It does not say "only": see "A row to change when later patches land" |
| P-21 | Class lists, assignments and answer keys are shared among the platform's teachers. | `docs/commercial/2026-12-11-site-claims-ledger.md:95` | owner must read |
| P-22 | Other students cannot see a student's grades or work, except in the two classroom activities described next. | `docs/commercial/privacy-at-a-glance-draft.md:38`; the two activities are P-49 and P-23 with P-24 | owner must read |
| P-49 | In Student Spotlight a teacher can ask to show a student's current work to the class; nothing is shown unless the student chooses Present Now, and then the work appears on the teacher's screen with the student's name. | `src/app/student/studentShellViews.jsx:351-353`; `src/components/teacher/StudentSpotlightView.jsx:39-40`; `src/components/teacher/LiveClassMonitor.jsx:733` | owner must read |
| P-23 | In class games students appear under made-up game names unless the teacher chooses to show names. | `docs/commercial/legal-research/wording-changes.md:61-65` (B) | owner must read |
| P-24 | If names are shown, classmates in the game and anyone who can see the classroom screen can read them, next to the score. | `docs/commercial/legal-research/wording-changes.md:61-65` (B) | owner must read |
| P-25 | Student records are stored with Google. | `docs/commercial/legal-research/16-claims-test-names-and-address.md:88` (B); `docs/commercial/legal-research/wording-changes.md:12` (B) | owner must read |
| P-26 | Where the records are stored: [TO BE DECIDED BY THE OWNER] | No source. `docs/commercial/legal-research/wording-changes.md:67-71` (B) and `docs/commercial/2026-12-11-site-claims-ledger.md:94`: the location is not recorded anywhere | owner must read and decide |
| P-27 | Where a district turns them on, some information also goes to systems the district already uses, such as the gradebook, Google Classroom and the district's own forms. | `docs/commercial/legal-research/16-claims-test-names-and-address.md:88` (B); `docs/commercial/2026-12-11-site-claims-ledger.md:94` | owner must read |
| P-28 | Messages to families go through the district's messaging system or the teacher's school email. | `docs/commercial/privacy-at-a-glance-draft.md:45` | owner must read |
| P-29 | AI assistance is a district-level switch. | `docs/commercial/2026-12-11-site-claims-ledger.md:97` | owner must read |
| P-30 | When it is on, AI helps teachers write questions. | `docs/commercial/2026-12-11-site-claims-ledger.md:98` | owner must read |
| P-31 | MathMaster sends the AI service lesson content and adds no student names, work or grades. | `docs/commercial/2026-12-11-site-claims-ledger.md:98` | owner must read |
| P-32 | Students do not chat with AI in MathMaster. | `docs/commercial/2026-12-11-site-claims-ledger.md:100` | owner must read |
| P-33 | AI never grades students; it can help a teacher draft a question and its key, and the teacher reviews it. | `docs/commercial/2026-12-11-site-claims-ledger.md:99` | owner must read |
| P-34 | The AI companies MathMaster uses: [TO BE DECIDED BY THE OWNER] | No source. `docs/commercial/2026-12-11-site-claims-ledger.md:98`: name the provider only after the planned change lands | owner must read and decide |
| P-35 | Read-aloud uses the voice built into the student's device or browser. | `docs/commercial/privacy-at-a-glance-draft.md:50` | owner must read |
| P-36 | Some browser voices are online, so the text being read aloud can leave the device. | `docs/commercial/2026-12-11-site-claims-ledger.md:118` | owner must read |
| P-37 | Translations are written in advance; MathMaster does not send a student's questions to a translation service. | `docs/commercial/privacy-at-a-glance-draft.md:50`; `docs/commercial/2026-12-11-site-claims-ledger.md:106` | owner must read |
| P-38 | How long records are kept: [TO BE DECIDED BY THE OWNER] | No source. `docs/commercial/privacy-at-a-glance-draft.md:52`: not to be published before the agreement is signed | owner must read and decide |
| P-39 | When the district asks, MathMaster deletes a student's account and learning records; records held by the district's other systems, such as Google Classroom and the gradebook, are deleted there. | `docs/commercial/2026-12-11-site-claims-ledger.md:101` | owner must read |
| P-40 | Some kinds of record, such as conduct reports and messages to families, stay unless the district asks for them too. | `docs/commercial/legal-research/wording-changes.md:183-187` (B); `docs/commercial/legal-research/wording-changes.md:79-83` (B); `docs/commercial/2026-12-11-site-claims-ledger.md:101` | owner must read |
| P-41 | A student's records in MathMaster are school records. | `docs/commercial/privacy-at-a-glance-draft.md:54` | owner must read |
| P-42 | To see them, to ask for a correction, or to ask for deletion, contact the student's school. | `docs/commercial/privacy-at-a-glance-draft.md:54` | owner must read |
| P-43 | The district decides whether to use MathMaster and asks for a family's consent where the law requires it. | `docs/commercial/legal-research/11-children-consent-and-other-laws.md:158` (B); `docs/commercial/legal-research/wording-changes.md:85-89` (B) | owner must read |
| P-44 | MathMaster keeps a teacher's name, school email, classes and settings, and a record of administrative actions and AI requests the teacher makes (when, and how large; not the text). | `docs/commercial/privacy-at-a-glance-draft.md:79` | owner must read |
| P-45 | When a teacher uses AI to build or repair an assignment, MathMaster sends the plan, the question and whatever the teacher types in the note to an outside AI service. | `docs/commercial/privacy-at-a-glance-draft.md:68` | owner must read |
| P-46 | Do not type a student's name, ID, grades, accommodations or anything about a particular student into those boxes; MathMaster does not check what is typed. | `docs/commercial/privacy-at-a-glance-draft.md:69` | owner must read |
| P-47 | Grades go to the gradebook and to Google Classroom under the teacher's own sign-in. | `docs/commercial/privacy-at-a-glance-draft.md:74` | owner must read |
| P-48 | For questions about this page, see the Contact page. | None needed: it points to the Contact page | owner must read |

### Terms

| Id | Sentence | Source | For the owner |
| --- | --- | --- | --- |
| T-01 | MathMaster is provided by MathMaster Learning LLC. | `docs/commercial/owner-decisions.md:199` (B) | owner must read |
| T-02 | The agreement between a school district and the company: [TO BE DECIDED BY THE OWNER] | No source | owner must read and decide |
| T-03 | Teachers sign in with Google, or with an email and password; with Google, a teacher must be on the authorized list. | `src/LoginScreen.jsx:282-293`; `docs/commercial/2026-12-11-site-claims-ledger.md:82` | owner must read |
| T-04 | Students sign in with a student ID and PIN, or with a Google account linked to their rostered ID. | `docs/commercial/2026-12-11-site-claims-ledger.md:82`; `docs/commercial/2026-12-11-site-claims-ledger.md:83` | owner must read |
| T-05 | A student who forgets a PIN asks the teacher to reset it. | `src/LoginScreen.jsx:275`; `docs/commercial/2026-12-11-site-claims-ledger.md:96` | owner must read |
| T-06 | Rules for acceptable use: [TO BE DECIDED BY THE OWNER] | No source | owner must read and decide |
| T-07 | Teachers: treat an assignment's text as shared, and do not write a real student's name or personal details into a question. | `docs/commercial/privacy-at-a-glance-draft.md:64` | owner must read |
| T-08 | MathMaster, including its question content, is proprietary. | `LICENSE:3` | owner must read |
| T-09 | SAT, ACT, TSIA2, ASVAB and STAAR are the names of tests owned by other organizations. | `docs/commercial/legal-research/16-claims-test-names-and-address.md:79` (B) | owner must read |
| T-10 | MathMaster is not affiliated with, sponsored by or approved by them. | `docs/commercial/legal-research/16-claims-test-names-and-address.md:79` (B) | owner must read |
| T-11 | MathMaster runs in the browser on Chromebooks, laptops and phones; there is nothing for students to install. | `docs/commercial/2026-12-11-site-claims-ledger.md:86` | owner must read |
| T-12 | It is tested in Chrome at Chromebook and phone sizes. | `docs/commercial/2026-12-11-site-claims-ledger.md:86` | owner must read |
| T-13 | MathMaster is designed and tested against the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA. | `docs/commercial/legal-research/14-accessibility-promises.md:79-81` (B); `docs/commercial/2026-12-11-site-claims-ledger.md:87` | owner must read |
| T-14 | Automated checks cover only part of WCAG, and this is not a statement that every page conforms today. | `docs/commercial/2026-12-11-site-claims-ledger.md:87`; `docs/commercial/legal-research/14-accessibility-promises.md:79` (B) | owner must read |
| T-15 | Fees and payment: [TO BE DECIDED BY THE OWNER] | No source | owner must read and decide |
| T-16 | Warranties and limits of liability: [TO BE DECIDED BY THE OWNER] | No source | owner must read and decide |
| T-17 | Ending use of MathMaster: [TO BE DECIDED BY THE OWNER] | No source | owner must read and decide |
| T-18 | The law that governs these terms: [TO BE DECIDED BY THE OWNER] | No source | owner must read and decide |
| T-19 | How these terms change: [TO BE DECIDED BY THE OWNER] | No source | owner must read and decide |
| T-20 | The date these terms take effect: [TO BE DECIDED BY THE OWNER] | No source | owner must read and decide |

### Contact

| Id | Sentence | Source | For the owner |
| --- | --- | --- | --- |
| C-01 | MathMaster is provided by MathMaster Learning LLC. | `docs/commercial/owner-decisions.md:199` (B) | owner must read |
| C-02 | Business address: [TO BE DECIDED BY THE OWNER] | No source. The owner's question Q16 | owner must read and decide |
| C-03 | How to contact the company: [TO BE DECIDED BY THE OWNER] | No source used. The owner's question Q16; see "Left out on purpose" below | owner must read and decide |
| C-04 | To see a student's records, to ask for a correction, or to ask for deletion, contact the student's school. | `docs/commercial/privacy-at-a-glance-draft.md:54` | owner must read |
| C-05 | A student who forgets a PIN asks the teacher to reset it. | `src/LoginScreen.jsx:275`; `docs/commercial/2026-12-11-site-claims-ledger.md:96` | owner must read |
| C-06 | If something looks wrong (you can see a student who is not yours, or a student reports seeing someone else's work), stop and tell your district's MathMaster administrator the same day. | `docs/commercial/privacy-at-a-glance-draft.md:81` | owner must read |

### A row to change when later patches land

| Row | Today's sentence | The later sentence | When |
| --- | --- | --- | --- |
| Row P-20 | A student's work, grades, supports and history are shared with the student's teacher or teachers of record. | Teachers see the work, grades, supports and history only of students in classes they teach. | Only after the teacher-boundary patches 1c (TEACHER-SEES-OWN-CLASSES), 1a (ASSIGNMENT-CLASSES-OWNER) and TEACHER-READS-OWN-STUDENT are on `main` and released. Until then the later sentence is not true and must not be published. |

The later sentence is the claims ledger's own (`:95`). Audit six found it rests on fixes that are not on `main`. Today's sentence says who a record is shared with and does not say nobody else can see it.

### Left out on purpose

| What | Why |
| --- | --- |
| A contact email | The brief for this lane says Contact leaves the contact method blank (Q16). `docs/commercial/owner-decisions.md:199` (B) records that the owner chose one company address on 16 December. It is not on the page. The owner or the integrator says whether it goes in. |
| "in the United States" | `wording-changes.md:67-71` (B): the storage location is not recorded anywhere. The claims ledger (`:94`) says the code cannot show it. |
| "We do not sell student information" | The claims ledger (`:93`) says this is a promise for a contract, not something the code shows. It is a blank (P-15). |
| The 30-day and 60-day deletion promise | `privacy-at-a-glance-draft.md:52`: not to be published before the agreement is signed. It is a blank (P-38). |
| Names of AI companies | The claims ledger (`:98`): name the provider only after the planned change lands. It is a blank (P-34). |
| "Our practice is written by us and does not contain actual test questions" | `16-claims-test-names-and-address.md:82` (B) says to confirm it is true before publishing. Nobody has. |
| "Teachers are told not to type student information into AI directions" | The claims ledger (`:98`) proposes it, and no screen tells a teacher so. The only such line is in the request written for the AI. It was in the first cut of P-31 and audit six found it untrue. See "Polish notes". |
| "AI is off unless the district asks for it" | The claims ledger (`:97`) marks "AI is off for a new district" as not true today. Only "a district-level switch" is used (P-29). |
| Any law by name, any date, any number of days | None was given to the lane. `publicPagesWords.test.mjs` fails if one appears. |
| The name of any district, school or person | The brief. The company's name is used (T-01, C-01), from `owner-decisions.md:199` (B). |

### Sentences the owner may want to weigh first

- **P-21** says class lists, assignments and answer keys are shared among all teachers on the platform. It is true today (claims ledger `:95`) and a visitor from another district will read it.
- **P-20** was reworded after audit six. It no longer says "only". The stronger sentence waits for three patches (see the row above).
- **P-22** comes from the older draft, and now names its two exceptions: Student Spotlight (P-49) and class games (P-23, P-24). The claims ledger (`:95`) adds that any signed-in account can list every class's name, period, course and teacher email, with no student names. The sentence does not say that.
- **"What MathMaster keeps about a student" reads as a full list and is not one.** Audit six found it leaves out questions a student sends the teacher, learning goals and class points. The lane found no document that states these for families, so it added no sentence. The owner may want the list completed, or its heading to say "includes".
- **T-03** now says teachers can also use an email and password. The lane did not check whether the authorized list also governs that way in, so the sentence claims it for Google only.
- **P-36** says some browser read-aloud voices are online. It is in the claims ledger (`:118`), and not in the older family draft.
- **P-40** says some records stay after a student is deleted unless the district asks. The legal research lists six kinds; the page names two.
- **T-09 and T-10** (test names) are the legal research's proposed line. It did not check who owns each name.
- **T-13 and T-14** (accessibility) say "designed and tested against", never "conforms".
- **T-08** rests on the `LICENSE` file, which names a person as copyright holder. The page does not name anyone.

## Checks

The patch, its sha256, its base, the tree it gives and the full suite's exact counts are in `slice-patches/README.md`. They are kept there because this page is inside the patch.

**Off means off.** `main` (`32a5b9bb4`) and this lane were each built in the same directory with the build stamp held fixed. `diff -r` of the two builds: exit 0, no line. 783 files each, and one sha256 over every file's sha256 is the same for both: `e2787d913c138676b3a051c9bf434fa3c6270a1920ce354221ce625b18fdad96`.

**First load, in bytes.** As written, then downloaded (gzip).

| Page | `main` | Switch off | Switch on (measured for information; it does not ship) |
| --- | --- | --- | --- |
| Sign in | 431,517 / 137,142 | 431,517 / 137,142 | 432,504 / 137,451 (+987 / +309) |
| Student home | 2,173,760 / 709,021 | 2,173,760 / 709,021 | 2,175,281 / 709,617 (+1,521 / +596) |
| Teacher home | 2,520,352 / 822,921 | 2,520,352 / 822,921 | 2,521,873 / 823,511 (+1,521 / +590) |

The page itself is two files fetched only when a page is opened: 10,442 bytes of script and 2,084 of styles, as written. On, the check still reads "within baseline", but the teacher's first load has little room and this would use some. That is for whoever turns the switch on to weigh.

**Tests that fail without the change.** `publicPagesFold.test.mjs` (6), `publicPagesWords.test.mjs` (7), `publicPagesLinks.test.mjs` (3) and `publicPagesReady.test.mjs` (4) are new; none can run on `main`. Each behaviour was broken once to see its test fail:

| Broken on purpose | What failed |
| --- | --- |
| The switch set to `true` | the fold test, and `switchLedger.test.mjs` (the row says off) |
| `main.jsx` asking the address without asking the switch first | the fold test |
| The page's `lazy()` taken out of the switch test | the fold test |
| A sentence changed without its row in the table | the words test |
| The contact method filled with an email address | the words test (four ways) |
| The sign-in links leaving `null` behind when off | the links test |
| A footer link without its new tab | the links test |
| A source line that is past the end of its file | the words test |
| The switch set to `true` **and** the fold test's own line changed to agree (audit six's way in) | the ready test, naming 3 draft pages and 15 blanks |
| The same, with every blank filled but the pages left as drafts | the ready test, naming 3 draft pages |
| The same, with the pages marked approved but one blank left | the ready test and the words test |
| A page's status set to a word other than draft or approved | the words test |
| The switch on with every page filled and approved, and `firebase.json` as it is today | the ready test: the no-cache list lacks `/privacy`, `/terms`, `/contact` |

And one thing that must pass: with every blank filled, every page approved, every row reading "owner approved", the three addresses on the no-cache list and the switch on, the ready test and the words test pass, a contact email among the owner's words included. Only the switch list's own row and the fold test's "off as shipped" line are then left to change, on purpose.

**In a browser.** `node tests/browser/publicPagesJourneys.mjs`: 148 checks, 148 passed. Chromium, the real app with in-memory fakes and the switch forced on for the test only. At 390 and at 1366 wide, signed out: each page opens with no sign-in form; every sentence is drawn; nothing runs past the right edge; the skip link is the first Tab and lands on the page; Tab reaches every link and each shows a focus ring; axe's WCAG 2.0 and 2.1 A and AA rules find nothing; every run of text is at least 4.5 to 1 in the light and the dark theme (lowest 7.85 and 9.7); in forced colours the blank and the draft notice keep their borders; in print the navigation is gone and the words are black on white. The sign-in page shows the three links for a student and for a teacher, inside the card, and a link opens its page. Signed in as a student, the foot of Home shows the three links above the build stamp, and one opens its page in a new tab.

**Other gates.** Lint: exit 0, nothing reported in a file of this lane. `npm run build` and `npm run build:firebase`: built. `npm run check:first-load`: within baseline. `node scripts/functions-manifest.mjs --compare main`: 280 functions, every definition identical. `npm run ledger:switches`: 9 files, 13 hunks, all (b), exit 0.

## What was not checked

- **The live system.** No sentence was checked against production. The sources are documents and code.
- **Whether any sentence is lawful or wise to publish.** That is the owner's review.
- **Safari, Firefox, an iPad, a real Chromebook, a real screen reader.** Chromium only, with axe's automated rules and a keyboard walk. Nobody listened to the pages.
- **Paper.** Print was checked by the browser's print styles and a PDF, not on a printer.
- **Browser text size and zoom above 100 percent** on these pages.
- **The links signed in as a teacher.** The teacher's screens have no such footer; the teacher view lane has said it will add the links to the account menu.
- **Grades and Assignments.** The footer links were checked in a browser on a student's Home. Grades and Assignments draw the same component and were not opened.
- **A build with the switch on, measured against the first-load budget.** On, the links add to the sign-in page's and the student's first load. See "Checks" for what was measured.
- **CI.** Nothing was pushed as a pull request, so no CI run exists. The browser check is not wired into a CI job; it was run by hand here.

## The change to `src/LoginScreen.jsx`, which other lanes share

Two places and no more: the import on line 6, and the one folded block on lines 504 to 512 (the last child of the sign-in card). Nothing else in the file moved. `LoginScreen.css` is untouched: the links use the class `mm-login__link` that is already there.

## For the integrator before the switch goes on

1. **Hosting's no-cache rule does not list these addresses.** `firebase.json` sends `Cache-Control: no-cache` for `/`, `/assignments`, `/grades` and the app's other addresses, by a list. `/privacy`, `/terms` and `/contact` are not on it. Off, that changes nothing. On, a browser could keep an old copy of the page's shell after a release and ask for files that are gone. Add the three to that list in the release that turns the switch on. **Why it is not in this patch:** `firebase.json` is not folded by the switch. A line added there is live at the next deploy whether the switch is on or off, so the patch would no longer change nothing while off, and the file was not on the list sent to the integrator. **What holds it instead:** `publicPagesReady.test.mjs` fails when the switch is on and the list lacks any of the three, so the switch cannot go on without them.
2. **The draft notice** comes off per page, with the owner's yes for that page.
3. **Signed in, an address like `/privacy` used to land on Home with "That page is not in MathMaster".** On, it opens the page. Off, unchanged.

## Polish notes

Things seen on the way that lack commercial polish. Raised, not fixed.

- The sign-in page has no link to help. A teacher who cannot sign in is told only "ask an existing teacher to add your email in Access".
- The sign-in page's headline panel says "Algebra practice". The platform now holds Grade 6 to Algebra II.
- The harness signs a synthetic teacher in at a plain `/`, so "Back to MathMaster" could not be checked to land on sign-in there. In production a signed-out visitor gets sign-in.
- The build stamp at the foot of student screens is a raw commit id. Beside "Privacy, Terms, Contact" it reads as a fault to a visitor. It may want a label, or to move.
- No screen tells a teacher not to type student information into the AI direction boxes. The Privacy page asks it of them (P-46), and the boxes themselves say nothing. A short notice beside each box would make the page's request something the product also says.
- The footer links open a new tab. A student who did not tick "Keep me signed in" is signed out in that tab, and audit six found this clears what the student's TEAMS card remembers on the device. Any new tab does this today; the links invite it.
- A blank that wraps on a phone draws its dashed box across two lines. It is clear, and it is not pretty. It goes away when the blanks are filled.
- The teacher's screens have no footer at all, so a teacher has nowhere to find these pages after signing in until the account menu carries them.
- The public page's header says only "MathMaster". There is no logo mark there, as there is on sign-in.
- `LICENSE` names a person, not the company, as the copyright holder. The company exists now; the owner may want the two to agree.

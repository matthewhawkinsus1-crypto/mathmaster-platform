# MathMaster privacy at a glance

**DRAFT. Not published. For the owner and counsel to review before any family or teacher sees it.**
Written 2026-12-10. Every sentence below describes what the platform does today. Where something is not yet in place, it says so.

*Notes for the owner are in italics and come out before publication.*

---

## For families

**What MathMaster is.** A math practice and testing website your child's school uses. Your child's teacher assigns the work and sees the results.

**What we keep about your child**

- Name, school ID number, class and teacher.
- The math work your child does: answers, steps, scratch work, attempts, time spent on a question, scores and grades.
- If the school has entered them: learning supports your child receives on the platform, such as extra time, read-aloud or a home language.
- If your child's teacher uses these features: attendance the teacher has posted in the school's gradebook, classroom conduct notes, and a record that a message was sent to you.
- If your child signs in with a school Google account: that account's email address. If your child signs in with an ID and PIN: the PIN is stored in a scrambled form that we cannot read back.

**What we do not keep.** No home address, no photos, no location, no payment details. We do not record your child's voice or camera. During a live class activity a teacher may briefly view a student's work on a question inside MathMaster. That view is a copy of the work as text and numbers, not a picture or a recording of the screen, and it is deleted automatically when the view ends.

**What we never do**

- We do not sell student information.
- We do not show advertising, and we do not use student information for advertising.
- There are no advertising or tracking tools in MathMaster.
- We do not build a profile of your child for anything other than their schoolwork.

**Who can see your child's information**

- Your child.
- Your child's math teacher or teachers.
- The school district's MathMaster administrator.
- The small number of people who run MathMaster, only to keep it working. *Owner: today this is one administrator account, which belongs to the district. Say who it is, and update this line when the company account exists (decision Q1).*

Other students cannot see your child's grades or work. In class games a student is given a game name for the shared screen; the teacher chooses whether game names or real names are shown.

**Where it is stored.** On Google's cloud services (Firebase) in the United States. *Owner: confirm the database region before publishing this sentence.*

**Where else it goes.** Only to systems your school district already uses, and only when the teacher sends it:

- your child's grades, to the district gradebook and to Google Classroom;
- messages to you, through the district's messaging system or the teacher's school email;
- conduct reports, to the district's own reporting form.

**Artificial intelligence.** Where your district allows it, teachers can use an AI tool inside MathMaster to help write and fix math questions (your district can turn this off). MathMaster sends that tool the lesson and the question, not your child's name, work or grades. Your child does not chat with an AI in MathMaster, and an AI does not grade your child's work. *Owner: a teacher can type anything into the request box; the acceptable use guidance for teachers below is what stands behind this paragraph. Confirm the AI providers' terms before publishing.*

**Read-aloud and translation.** Read-aloud uses the voice built into your child's device or browser. Translations are written in advance; MathMaster does not send your child's questions to a translation service.

**How long we keep it.** For as long as the school district uses MathMaster. The district can ask us to delete a student's records. *Owner: the deletion promise (30 days after the contract ends, backups gone by day 60; accepted 2026-12-10) goes here once the agreement is signed, counsel has worded it and the tools have been used for real. Do not publish it before.*

**Your rights.** Your child's records in MathMaster are school records. To see them, to ask for a correction, or to ask for deletion, contact your child's school; the school can do all three, and we help the school do it.

**Questions.** Write to MathMaster Learning LLC at contact@mathmasterlearning.org.

---

## For teachers

**You can see** the students in the classes you teach: their work, grades, supports and history. You cannot see other teachers' students.

**What other teachers can see of yours.** Assignments, answer keys, the class list and shared settings are visible to every teacher on the platform today. Treat an assignment's text as shared: do not write a real student's name or personal details into a question.

**When you use AI to build or repair an assignment**

- MathMaster sends your plan, the question and whatever you type in the note to an outside AI service (today OpenAI, or Google's Gemini for Honors repairs; Claude, from Anthropic, is planned to replace both).
- **Do not type a student's name, ID, grades, accommodations or anything about a particular student into those boxes.** MathMaster does not check what you type.
- The same applies when you use "copy request" and paste into an AI tool of your own. Follow your district's rules about outside AI tools.

**When you send grades, messages or reports**

- Grades go to your gradebook and to Google Classroom under your own sign-in. Messages go from your own messaging account or school email. Conduct reports go to the district's form. Check them as you would if you had typed them yourself.
- The browser extension works only through tabs you are signed in to. It does not store your gradebook or messaging password.

**Projecting your screen.** Class games give each student a game name, and by default the shared board shows only the top few places; you choose the name setting. Other teacher screens show names and grades: check what is on the projector.

**Your own information.** We keep your name, school email, your classes, your settings, and a record of administrative actions and AI requests you make (when, and how large; not the text).

**If something looks wrong** (you can see a student who is not yours, or a student reports seeing someone else's work), stop and tell your district's MathMaster administrator the same day.

---

## What this page is based on

For the reviewer, not for publication.

| Statement | Where it is shown |
| --- | --- |
| No advertising or tracking | `docs/commercial/generated/outbound-services.md`; `src/firebaseApp.js:36-39` |
| Who can see a student's record | `firestore.rules:75-78`, `:99-115`, `:878` |
| PIN stored scrambled | `functions/lib/auth.js:135-149` |
| Screen images deleted automatically | `functions/platformFunctions.js:183` |
| Game names and the top-few board | `functions/liveChallengeFunctions.js:994-1013`; `functions/shared/liveChallengePrivacy.mjs:1-19`; the teacher's name choice (code names by default; first name and last initial; first name; full name) `src/components/liveChallenge/LiveChallengeTeacher.jsx:1369-1374`; only the room's teacher and invited students can read the board (`firestore.rules:1642-1683`) |
| No camera, microphone or location | no such browser permission is requested anywhere in `src/` (searched 2026-12-10) |
| Where data goes | `docs/commercial/subprocessors-and-data-flows.md` |
| AI receives lesson content only | same, section 3; `tests/platform/assignmentAiStudentDataBoundary.test.mjs` |
| Read-aloud and translation | `src/platform/language/speechText.js:2393-2399`; `src/platform/language/translationProviders.js:26-29` |
| Any teacher can read all assignments and keys | tenancy design, section 1.3 B |
| One student can be deleted | `functions/accountsFunctions.js:2656` |

*For counsel (sources read 2026-12-10):* the rights paragraph follows FERPA's structure, in which a parent's right to inspect and seek amendment of education records is exercised through the school (34 CFR 99.10, 99.20). Texas Education Code §32.1021 directs the Texas Education Agency to adopt standards that include parental consent for a student's use of software applications; the agency issued them by letter on 2023-11-30. Whether and how that reaches this product is for counsel and the district. The federal children's privacy rule's notice requirements (16 CFR 312.4, and the retention notice in 312.10) should be checked against the final wording of this page if students under 13 use the platform.

/*
 * THE WORDS OF THE PUBLIC PAGES: DRAFTS, NOT APPROVED.
 *
 * Every sentence here was taken from what this repository's own documents
 * already state as true, or is a blank. Each has an id, and each id has a row
 * in docs/handoffs/lanes/public-pages.md giving the sentence, its source file
 * and line, and "owner must read". tests/platform/publicPagesWords.test.mjs
 * fails when a sentence here has no row there, or the two differ by a letter.
 *
 * Where no source exists the draft says OWNER_BLANK. Nothing here invents a
 * promise, an address, a phone number, an email, a date or a law. The owner
 * does his own legal review before the switch is turned on.
 *
 * A page is { title, lead, sections: [{ heading, items }] }. An item is
 * { id, text }; `list: true` draws it as a bullet with its neighbours.
 */

/** The blank only the owner can fill. Drawn so it cannot be missed. */
export const OWNER_BLANK = '[TO BE DECIDED BY THE OWNER]';

/** Shown at the top of every page while its words are a draft. */
export const DRAFT_NOTICE = 'Draft. These words have not been approved for publication.';

/*
 * A page's status is 'draft' or 'approved', and only the owner makes it
 * 'approved'. tests/platform/publicPagesReady.test.mjs fails when the switch
 * is on while any page is still a draft or still holds a blank.
 */
const privacy = {
  title: 'Privacy',
  status: 'draft',
  sections: [
    {
      heading: 'What MathMaster is',
      items: [
        { id: 'P-01', text: 'MathMaster is a math practice and testing website that schools use.' },
        { id: 'P-02', text: 'A student\'s teacher assigns the work and sees the results.' },
      ],
    },
    {
      heading: 'What MathMaster keeps about a student',
      items: [
        { id: 'P-03', list: true, text: 'Name, school ID number, class and teacher.' },
        { id: 'P-04', list: true, text: 'The math work a student does: answers, steps, handwritten or drawn scratch work, attempts, time spent on a question, scores and grades.' },
        { id: 'P-05', list: true, text: 'If the school has entered them: learning supports the student receives on the platform, such as extra time, read-aloud or a home language.' },
        { id: 'P-06', list: true, text: 'If the student\'s teacher uses these features: attendance the teacher has posted in the school\'s gradebook, classroom conduct notes, and a record that a message was sent to the family.' },
        { id: 'P-07', list: true, text: 'If a student signs in with a school Google account: that account\'s email address.' },
        { id: 'P-08', list: true, text: 'If a student signs in with an ID and PIN: the PIN is stored in a scrambled form that cannot be read back.' },
      ],
    },
    {
      heading: 'What MathMaster does not keep',
      items: [
        { id: 'P-09', text: 'No home address, no photos of the student, no location, no payment details.' },
        { id: 'P-10', text: 'MathMaster does not collect fingerprints, face scans or voice recordings.' },
        { id: 'P-11', text: 'During class a teacher may briefly see the question a student is working on and the student\'s work on it.' },
        { id: 'P-12', text: 'That view is not a picture or video of the student or their device, and it is removed automatically soon after it ends.' },
      ],
    },
    {
      heading: 'Advertising, tracking and sale',
      items: [
        { id: 'P-13', text: 'MathMaster shows no advertising.' },
        { id: 'P-14', text: 'There is no advertising or tracking code in MathMaster.' },
        { id: 'P-15', text: `Sale of student information: ${OWNER_BLANK}` },
      ],
    },
    {
      heading: 'Who can see a student\'s information',
      items: [
        { id: 'P-16', list: true, text: 'The student.' },
        { id: 'P-17', list: true, text: 'The student\'s math teacher or teachers.' },
        { id: 'P-18', list: true, text: 'The school district\'s MathMaster administrator.' },
        { id: 'P-19', list: true, text: `The people who run MathMaster: ${OWNER_BLANK}` },
        { id: 'P-20', text: 'A student\'s work, grades, supports and history are shared with the student\'s teacher or teachers of record.' },
        { id: 'P-21', text: 'Class lists, assignments and answer keys are shared among the platform\'s teachers.' },
        { id: 'P-22', text: 'Other students cannot see a student\'s grades or work, except in the two classroom activities described next.' },
        { id: 'P-49', text: 'In Student Spotlight a teacher can ask to show a student\'s current work to the class; nothing is shown unless the student chooses Present Now, and then the work appears on the teacher\'s screen with the student\'s name.' },
        { id: 'P-23', text: 'In class games students appear under made-up game names unless the teacher chooses to show names.' },
        { id: 'P-24', text: 'If names are shown, classmates in the game and anyone who can see the classroom screen can read them, next to the score.' },
      ],
    },
    {
      heading: 'Where it is stored and where else it goes',
      items: [
        { id: 'P-25', text: 'Student records are stored with Google.' },
        { id: 'P-26', text: `Where the records are stored: ${OWNER_BLANK}` },
        { id: 'P-27', text: 'Where a district turns them on, some information also goes to systems the district already uses, such as the gradebook, Google Classroom and the district\'s own forms.' },
        { id: 'P-28', text: 'Messages to families go through the district\'s messaging system or the teacher\'s school email.' },
      ],
    },
    {
      heading: 'Artificial intelligence',
      items: [
        { id: 'P-29', text: 'AI assistance is a district-level switch.' },
        { id: 'P-30', text: 'When it is on, AI helps teachers write questions.' },
        { id: 'P-31', text: 'MathMaster sends the AI service lesson content and adds no student names, work or grades.' },
        { id: 'P-32', text: 'Students do not chat with AI in MathMaster.' },
        { id: 'P-33', text: 'AI never grades students; it can help a teacher draft a question and its key, and the teacher reviews it.' },
        { id: 'P-34', text: `The AI companies MathMaster uses: ${OWNER_BLANK}` },
      ],
    },
    {
      heading: 'Read-aloud and translation',
      items: [
        { id: 'P-35', text: 'Read-aloud uses the voice built into the student\'s device or browser.' },
        { id: 'P-36', text: 'Some browser voices are online, so the text being read aloud can leave the device.' },
        { id: 'P-37', text: 'Translations are written in advance; MathMaster does not send a student\'s questions to a translation service.' },
      ],
    },
    {
      heading: 'How long records are kept, and deletion',
      items: [
        { id: 'P-38', text: `How long records are kept: ${OWNER_BLANK}` },
        { id: 'P-39', text: 'When the district asks, MathMaster deletes a student\'s account and learning records; records held by the district\'s other systems, such as Google Classroom and the gradebook, are deleted there.' },
        { id: 'P-40', text: 'Some kinds of record, such as conduct reports and messages to families, stay unless the district asks for them too.' },
      ],
    },
    {
      heading: 'A family\'s rights',
      items: [
        { id: 'P-41', text: 'A student\'s records in MathMaster are school records.' },
        { id: 'P-42', text: 'To see them, to ask for a correction, or to ask for deletion, contact the student\'s school.' },
        { id: 'P-43', text: 'The district decides whether to use MathMaster and asks for a family\'s consent where the law requires it.' },
      ],
    },
    {
      heading: 'For teachers',
      items: [
        { id: 'P-44', text: 'MathMaster keeps a teacher\'s name, school email, classes and settings, and a record of administrative actions and AI requests the teacher makes (when, and how large; not the text).' },
        { id: 'P-45', text: 'When a teacher uses AI to build or repair an assignment, MathMaster sends the plan, the question and whatever the teacher types in the note to an outside AI service.' },
        { id: 'P-46', text: 'Do not type a student\'s name, ID, grades, accommodations or anything about a particular student into those boxes; MathMaster does not check what is typed.' },
        { id: 'P-47', text: 'Grades go to the gradebook and to Google Classroom under the teacher\'s own sign-in.' },
      ],
    },
    {
      heading: 'Questions',
      items: [
        { id: 'P-48', text: 'For questions about this page, see the Contact page.' },
      ],
    },
  ],
};

const terms = {
  title: 'Terms',
  status: 'draft',
  sections: [
    {
      heading: 'Who provides MathMaster',
      items: [
        { id: 'T-01', text: 'MathMaster is provided by MathMaster Learning LLC.' },
        { id: 'T-02', text: `The agreement between a school district and the company: ${OWNER_BLANK}` },
      ],
    },
    {
      heading: 'Accounts',
      items: [
        { id: 'T-03', text: 'Teachers sign in with Google, or with an email and password; with Google, a teacher must be on the authorized list.' },
        { id: 'T-04', text: 'Students sign in with a student ID and PIN, or with a Google account linked to their rostered ID.' },
        { id: 'T-05', text: 'A student who forgets a PIN asks the teacher to reset it.' },
      ],
    },
    {
      heading: 'Using MathMaster',
      items: [
        { id: 'T-06', text: `Rules for acceptable use: ${OWNER_BLANK}` },
        { id: 'T-07', text: 'Teachers: treat an assignment\'s text as shared, and do not write a real student\'s name or personal details into a question.' },
      ],
    },
    {
      heading: 'Ownership',
      items: [
        { id: 'T-08', text: 'MathMaster, including its question content, is proprietary.' },
      ],
    },
    {
      heading: 'Test names',
      items: [
        { id: 'T-09', text: 'SAT, ACT, TSIA2, ASVAB and STAAR are the names of tests owned by other organizations.' },
        { id: 'T-10', text: 'MathMaster is not affiliated with, sponsored by or approved by them.' },
      ],
    },
    {
      heading: 'Devices and accessibility',
      items: [
        { id: 'T-11', text: 'MathMaster runs in the browser on Chromebooks, laptops and phones; there is nothing for students to install.' },
        { id: 'T-12', text: 'It is tested in Chrome at Chromebook and phone sizes.' },
        { id: 'T-13', text: 'MathMaster is designed and tested against the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA.' },
        { id: 'T-14', text: 'Automated checks cover only part of WCAG, and this is not a statement that every page conforms today.' },
      ],
    },
    {
      heading: 'Not yet written',
      items: [
        { id: 'T-15', list: true, text: `Fees and payment: ${OWNER_BLANK}` },
        { id: 'T-16', list: true, text: `Warranties and limits of liability: ${OWNER_BLANK}` },
        { id: 'T-17', list: true, text: `Ending use of MathMaster: ${OWNER_BLANK}` },
        { id: 'T-18', list: true, text: `The law that governs these terms: ${OWNER_BLANK}` },
        { id: 'T-19', list: true, text: `How these terms change: ${OWNER_BLANK}` },
        { id: 'T-20', list: true, text: `The date these terms take effect: ${OWNER_BLANK}` },
      ],
    },
  ],
};

const contact = {
  title: 'Contact',
  status: 'draft',
  sections: [
    {
      heading: 'MathMaster Learning LLC',
      items: [
        { id: 'C-01', text: 'MathMaster is provided by MathMaster Learning LLC.' },
        { id: 'C-02', text: `Business address: ${OWNER_BLANK}` },
        { id: 'C-03', text: `How to contact the company: ${OWNER_BLANK}` },
      ],
    },
    {
      heading: 'Students and families',
      items: [
        { id: 'C-04', text: 'To see a student\'s records, to ask for a correction, or to ask for deletion, contact the student\'s school.' },
        { id: 'C-05', text: 'A student who forgets a PIN asks the teacher to reset it.' },
      ],
    },
    {
      heading: 'Teachers',
      items: [
        { id: 'C-06', text: 'If something looks wrong (you can see a student who is not yours, or a student reports seeing someone else\'s work), stop and tell your district\'s MathMaster administrator the same day.' },
      ],
    },
  ],
};

/** Page id -> its words. */
export const PUBLIC_PAGE_WORDS = { privacy, terms, contact };

/** Every sentence of every page, in order: [{ page, id, text }]. */
export const publicPageSentences = () => Object.entries(PUBLIC_PAGE_WORDS).flatMap(([page, words]) => words.sections
  .flatMap((section) => section.items.map((item) => ({ page, id: item.id, text: item.text }))));

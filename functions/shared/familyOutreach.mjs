// A QUICK MESSAGE TO A STUDENT'S FAMILY, WITH THE STUDENT'S PLAN
// (owner 2026-12-08; docs/plans/2026-12-08-family-message-creator.md).
//
// The teacher picks a student and a purpose; this drafts the message. The
// part that matters most is the plan: the work MathMaster already recommends
// to the student, each with the day it closes.
//
// THE PLAN IS THE STUDENT'S OWN. `familyPlanOf` is handed the answer the
// student's "My TEAMS grade" card gets (functions/shared/myTeamsGrades.mjs
// planMyTeamsGrades, through getStudentTeamsGrades, the teacher's "View as
// student"). It reads the steps off it in the server's own "Biggest boost"
// order and words them. It adds nothing up, ranks nothing and decides
// nothing, so the family, the student and the teacher see one plan.
//
// WORDS A FAMILY READS. Plain sentences, the student's first name, only this
// student. No internal term (INTERNAL_TERMS), no ID, and nothing about what
// happens to a pass that is not used.
//
// What differs by district is in familyOutreachDistrict.mjs. What is the
// teacher's own (the name they sign, their tutoring times) is a setting,
// never a constant here.
//
// Pure: no Firestore, no network, no clock except what is passed in.

import { DEFAULT_DISTRICT_OUTREACH, OUTREACH_CHANNELS, OUTREACH_EMAIL_OPENS, OUTREACH_PURPOSE_IDS } from './familyOutreachDistrict.mjs';
import { resolveStudentIdentity, studentNamePartsFromIdentity } from './studentIdentity.mjs';

const text = (value) => String(value ?? '').trim();
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const oneLine = (value, limit) => text(value).replace(/\s+/g, ' ').slice(0, limit);

export class FamilyOutreachError extends Error {
  constructor(message, code = 'failed-precondition') {
    super(message);
    this.name = 'FamilyOutreachError';
    this.code = code;
  }
}
const refuse = (message, code) => { throw new FamilyOutreachError(message, code); };

/* ------------------------------------------------------------ purposes */

/**
 * Why the teacher is writing. `categories`: the Parent Contact reasons a
 * message of this purpose may be logged under, the first when nothing else
 * applies. `plan`: whether the plan is in the draft unless the teacher says
 * otherwise.
 */
export const OUTREACH_PURPOSES = Object.freeze({
  plan: Object.freeze({ id: 'plan', label: 'Plan to raise the grade', categories: Object.freeze(['academics', 'failingGrade']), plan: true }),
  missingWork: Object.freeze({ id: 'missingWork', label: 'Missing work', categories: Object.freeze(['missingWork']), plan: true }),
  goodNews: Object.freeze({ id: 'goodNews', label: 'Good news', categories: Object.freeze(['positiveContact']), plan: false }),
  note: Object.freeze({ id: 'note', label: 'A note', categories: Object.freeze(['other', 'academics', 'attendance', 'behavior']), plan: false }),
});

export const outreachPurpose = (id) => OUTREACH_PURPOSES[text(id)] || null;

/** The Parent Contact reason: a plan sent for a grade below passing is a failing-grade contact. */
export const outreachContactCategory = (purposeId, plan = null, profile = DEFAULT_DISTRICT_OUTREACH) => {
  const purpose = outreachPurpose(purposeId) || OUTREACH_PURPOSES.note;
  if (purpose.id === 'plan' && isNumber(plan?.average) && plan.average < profile.gradebook.passing) return 'failingGrade';
  return purpose.categories[0];
};

/** The reason a queued message may carry: one of its purpose's, else the purpose's first. */
export const allowedContactCategory = (purposeId, requested) => {
  const purpose = outreachPurpose(purposeId) || OUTREACH_PURPOSES.note;
  return purpose.categories.includes(text(requested)) ? text(requested) : purpose.categories[0];
};

/* ------------------------------------------------------------ the teacher's own settings */

export const OUTREACH_SETTINGS_LIMITS = Object.freeze({ signName: 80, tutoring: 160 });

/** The stored settings, read safely. `fallbackName`: the name on the teacher's account. */
export const normalizeOutreachSettings = (stored = {}, { fallbackName = '' } = {}) => ({
  // The name the teacher signs with: "Ms. Lane".
  signName: oneLine(stored?.signName, OUTREACH_SETTINGS_LIMITS.signName) || oneLine(fallbackName, OUTREACH_SETTINGS_LIMITS.signName),
  // Tutoring times, in the teacher's words: "Tuesday and Thursday, 4:15 to 5:00".
  tutoring: oneLine(stored?.tutoring, OUTREACH_SETTINGS_LIMITS.tutoring),
  emailOpensIn: OUTREACH_EMAIL_OPENS.includes(stored?.emailOpensIn) ? stored.emailOpensIn : OUTREACH_EMAIL_OPENS[0],
});

export const validateOutreachSettingsInput = (input = {}) => {
  if (text(input?.signName).length > OUTREACH_SETTINGS_LIMITS.signName) refuse(`Your name can be up to ${OUTREACH_SETTINGS_LIMITS.signName} characters.`, 'invalid-argument');
  if (text(input?.tutoring).length > OUTREACH_SETTINGS_LIMITS.tutoring) refuse(`Tutoring times can be up to ${OUTREACH_SETTINGS_LIMITS.tutoring} characters.`, 'invalid-argument');
  if (input?.emailOpensIn !== undefined && !OUTREACH_EMAIL_OPENS.includes(input.emailOpensIn)) refuse('Choose Outlook on the web or your default mail app.', 'invalid-argument');
  return normalizeOutreachSettings(input);
};

/* ------------------------------------------------------------ the plan, read off the student's card */

const dayWords = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' });
const shortDay = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' });
const keyToUtc = (dateKey) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(text(dateKey));
  return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
};
/** "Fri, Dec 11" for a day key; '' when it is not one. */
export const familyDayWords = (dateKey) => {
  const at = keyToUtc(dateKey);
  return at === null ? '' : dayWords.format(at);
};
const zonedKey = (value, timeZone) => {
  const at = typeof value === 'number' ? value : Date.parse(text(value));
  if (!Number.isFinite(at)) return '';
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);
};

const LATE_PASS_KIND = 'latePass';
const namesOr = (names) => (names.length <= 2 ? names.join(' or ') : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`);

// One step of the student's plan, in a family's words. The label is the one
// the student sees, so a parent and a student are talking about the same
// thing; only the kind of work is said plainly.
const stepOf = (move) => {
  const label = text(move?.label) || 'Assignment';
  const raised = (Array.isArray(move?.raises) ? move.raises : []).map((raise) => text(raise?.name)).filter(Boolean);
  let words = label;
  if (move.kind === LATE_PASS_KIND) words = `Use a Late Pass to reopen ${label}`;
  else if (move.kind === 'recovery') words = `Second try: ${raised[0] || label}`;
  else if (move.needs && Number(move.needs.more) >= 1 && Array.isArray(move.needs.of) && move.needs.of.length) {
    words = `${label}: finish ${Math.floor(move.needs.more)} of ${namesOr(move.needs.of.map(text).filter(Boolean))}`;
  }
  return {
    key: text(move.key),
    kind: text(move.kind),
    label: words,
    // The day the work closes, as the student's card has it; null when the
    // card shows none.
    closes: /^\d{4}-\d{2}-\d{2}$/.test(text(move.closes)) ? text(move.closes) : null,
    // The most a make-up or second try counts for: "counts up to 70".
    cap: isNumber(move.cap) ? move.cap : null,
  };
};

/**
 * The plan a family message carries, read off one class of the answer the
 * student's own card gets (`answer.classes[0]`), or `{ available: false,
 * reason }` when there is no answer to read (the sentence is for the
 * teacher's screen, never for the message).
 */
export const familyPlanOf = (answer, { reason = '' } = {}) => {
  if (!answer || typeof answer !== 'object') {
    return { available: false, reason: text(reason) || 'There is no gradebook plan for this student right now.', average: null, asOf: null, missing: 0, steps: [] };
  }
  const moves = Array.isArray(answer.moves) ? answer.moves : [];
  const byKey = new Map(moves.map((move) => [text(move?.key), move]));
  // The student's first order: "Biggest boost". A step the order leaves out
  // keeps its place at the end, as on the student's screen.
  const ordered = (Array.isArray(answer.paths?.impact) ? answer.paths.impact : []).map(text).filter((key) => byKey.has(key));
  const keys = [...ordered, ...moves.map((move) => text(move?.key)).filter((key) => key && !ordered.includes(key))];
  return {
    available: true,
    reason: null,
    // The gradebook's own average, as last read. Never the estimate.
    average: isNumber(answer.average) ? answer.average : null,
    asOf: text(answer.asOf) || null,
    missing: (Array.isArray(answer.items) ? answer.items : []).filter((item) => item?.status === 'missing').length,
    steps: keys.map((key) => stepOf(byKey.get(key))),
  };
};

/* ------------------------------------------------------------ the draft */

/** The student's first name, or "your student" when no name is on file. */
export const familyFirstName = (student = {}) => {
  const parts = studentNamePartsFromIdentity(resolveStudentIdentity(student));
  return text(parts.firstName) || 'your student';
};

const stepLine = (step, { today, long }) => {
  const when = step.closes ? (step.closes === today ? 'closes today' : `closes ${familyDayWords(step.closes)}`) : '';
  if (!long) return when ? `${step.label} (${when})` : step.label;
  const cap = step.cap !== null ? ` It counts up to ${Math.round(step.cap)}.` : '';
  return `${step.label}${when ? `: ${when}.` : '.'}${cap}`;
};

const gradeSentence = ({ first, plan, profile, long }) => {
  if (!profile.plan.showAverage || !plan?.available || !isNumber(plan.average)) return '';
  const asOf = long && plan.asOf ? shortDay.format(keyToUtc(zonedKey(plan.asOf, 'America/Chicago')) ?? Date.parse(plan.asOf)) : '';
  return long
    ? `${first}'s grade in ${profile.gradebook.familyName} is ${plan.average} right now${asOf ? ` (as of ${asOf})` : ''}.`
    : `${first}'s grade is ${plan.average} right now.`;
};

// What comes before the steps, by purpose.
const opening = ({ purpose, first, plan, profile, long, steps }) => {
  const grade = gradeSentence({ first, plan, profile, long });
  const below = isNumber(plan?.average) && plan.average < profile.gradebook.passing;
  if (purpose === 'goodNews') {
    return [`Good news: ${first} is doing good work in class.`, !below ? grade : '', 'Thank you for your support at home.'].filter(Boolean).join(' ');
  }
  if (purpose === 'note') return '';
  if (purpose === 'missingWork') {
    const missing = plan?.available ? plan.missing : 0;
    const count = missing ? `${first} has ${missing} missing ${missing === 1 ? 'grade' : 'grades'}.` : `${first} has work to finish.`;
    return [count, grade].filter(Boolean).join(' ');
  }
  const can = steps ? (below ? `${first} can still raise it.` : `${first} can still raise it or keep it up.`) : '';
  return [grade, grade ? can : ''].filter(Boolean).join(' ');
};

const stepsIntro = ({ purpose, first, long }) => {
  if (purpose === 'missingWork') return long ? `${first} can still do this work:` : 'Work to do:';
  if (purpose === 'note' || purpose === 'goodNews') return long ? `Here is ${first}'s next work:` : 'Next work:';
  return long ? 'This work will help the most:' : 'Next steps:';
};

const noSteps = ({ purpose, first }) => (purpose === 'plan' || purpose === 'missingWork'
  ? `Please have ${first} see me about what to do next.`
  : '');

const build = ({ purpose, channel, first, classLabel, settings, plan, includePlan, profile, today, stepCount, tutoring }) => {
  const long = channel === OUTREACH_CHANNELS.EMAIL;
  const steps = includePlan && plan?.available ? plan.steps.slice(0, stepCount) : [];
  const who = settings.signName
    ? (long ? `This is ${settings.signName}, ${first}'s teacher${classLabel ? ` for ${classLabel}` : ''}.` : `Hello from ${settings.signName}${classLabel ? ` (${classLabel})` : ''}.`)
    : (long ? `I am ${first}'s teacher${classLabel ? ` for ${classLabel}` : ''}.` : `Hello from ${first}'s teacher${classLabel ? ` (${classLabel})` : ''}.`);
  const open = opening({ purpose, first, plan: includePlan || purpose !== 'note' ? plan : null, profile, long, steps: steps.length });
  // A dash, not a number: the student's own labels often start with one ("1. Practice").
  const list = steps.map((step) => `- ${stepLine(step, { today, long })}`);
  const none = includePlan && !steps.length ? noSteps({ purpose, first }) : '';
  const help = tutoring && settings.tutoring && (purpose === 'plan' || purpose === 'missingWork') ? `Tutoring: ${settings.tutoring}.`.replace(/\.\.$/, '.') : '';
  const required = text(profile.requiredWording[channel]);
  if (!long) {
    const head = [who, open].filter(Boolean).join(' ');
    return [
      head,
      ...(list.length ? [stepsIntro({ purpose, first, long }), ...list] : []),
      none,
      help,
      purpose === 'goodNews' ? '' : 'Please reply with any questions.',
      required,
    ].filter(Boolean).join('\n');
  }
  return [
    'Hello,',
    [who, open].filter(Boolean).join(' '),
    ...(list.length ? [[stepsIntro({ purpose, first, long }), ...list].join('\n'), `${first} can see this same list in MathMaster.`] : []),
    none,
    help,
    purpose === 'goodNews' ? '' : 'Please reply to this email with any questions.',
    required,
    ['Thank you,', settings.signName].filter(Boolean).join('\n'),
  ].filter(Boolean).join('\n\n');
};

const SUBJECTS = Object.freeze({
  plan: (first, classLabel) => `${first}'s plan${classLabel ? ` for ${classLabel}` : ''}`,
  missingWork: (first, classLabel) => `${first}'s missing work${classLabel ? ` in ${classLabel}` : ''}`,
  goodNews: (first, classLabel) => `Good news about ${first}${classLabel ? ` in ${classLabel}` : ''}`,
  note: (first, classLabel) => `A note about ${first}${classLabel ? ` in ${classLabel}` : ''}`,
});

/**
 * One student's message for one channel: `{ subject, body, steps }`, where
 * `steps` are the plan steps the body names (for the screen and the tests).
 *
 * A text always fits the channel: if it would not, the last step is left
 * out, then the tutoring line, and so on down to one step; only then is it
 * cut, with "…".
 *
 * @param {object} input
 *   purpose, channel, student (a grades record: name fields only are read),
 *   classLabel, settings (normalizeOutreachSettings), plan (familyPlanOf),
 *   includePlan (default: the purpose's own), profile, now, timeZone
 */
export const draftFamilyMessage = ({
  purpose: purposeId = 'plan', channel = OUTREACH_CHANNELS.TEXT, student = {}, classLabel = '', settings = {}, plan = null, includePlan = null,
  profile = DEFAULT_DISTRICT_OUTREACH, now = Date.now(), timeZone = 'America/Chicago',
} = {}) => {
  const purpose = outreachPurpose(purposeId) && profile.purposes.includes(text(purposeId)) ? text(purposeId) : refuse('Choose what the message is for.', 'invalid-argument');
  if (!Object.values(OUTREACH_CHANNELS).includes(channel) || !profile.channels[channel]?.enabled) refuse('That way of sending is not available.', 'invalid-argument');
  const first = familyFirstName(student);
  const withPlan = includePlan === null || includePlan === undefined ? OUTREACH_PURPOSES[purpose].plan : includePlan === true;
  const limits = profile.channels[channel];
  const most = channel === OUTREACH_CHANNELS.EMAIL ? profile.plan.stepsInEmail : profile.plan.stepsInText;
  const common = {
    purpose, channel, first, classLabel: oneLine(classLabel, 60), settings: normalizeOutreachSettings(settings), plan, includePlan: withPlan, profile,
    today: zonedKey(now, timeZone),
  };
  // Fewer steps before no tutoring line, down to one step.
  const tries = [];
  for (let count = most; count >= 1; count -= 1) tries.push({ stepCount: count, tutoring: true });
  for (let count = Math.min(most, 2); count >= 1; count -= 1) tries.push({ stepCount: count, tutoring: false });
  let body = '';
  let used = tries[0];
  for (const option of tries) {
    used = option;
    body = build({ ...common, ...option });
    if (body.length <= limits.maxLength) break;
  }
  if (body.length > limits.maxLength) body = `${body.slice(0, limits.maxLength - 1)}…`;
  const steps = withPlan && plan?.available ? plan.steps.slice(0, used.stepCount).filter((step) => body.includes(step.label)) : [];
  return {
    subject: SUBJECTS[purpose](first, common.classLabel).slice(0, limits.subjectMaxLength || 150),
    body,
    steps: steps.map((step) => ({ label: step.label, closes: step.closes })),
  };
};

/* ------------------------------------------------------------ checks on what the teacher sends */

// Words that are MathMaster's own, never a family's.
const INTERNAL_PATTERNS = Object.freeze([
  ['#Count', /#\s?count/i],
  ['route', /\broutes?\b|\brouted\b/i],
  ['Recovery door', /recovery\s+door/i],
  ['Sync', /\bsync(ed|ing|s)?\b/i],
  // Nothing is said about passes and points (owner 2026-12-05).
  ['Class Points', /class\s+points/i],
  ['ID', /\b(sis)?student\s?id\b|\bdistrict\s+id\b/i],
]);

export const INTERNAL_TERMS = Object.freeze(INTERNAL_PATTERNS.map(([name]) => name));

/** The internal terms a message uses (their names), for a warning on the screen. */
export const internalTermsIn = (body) => INTERNAL_PATTERNS.filter(([, pattern]) => pattern.test(String(body ?? ''))).map(([name]) => name);

const nameWords = (value) => text(value).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9' -]/g, ' ').replace(/\s+/g, ' ').trim();

/**
 * Whether a message names another student of the class by first and last
 * name ("Sam Rivera" or "Rivera, Sam"). A family reads only about their own
 * child. First names alone are not checked: they are ordinary words too.
 * Returns that student's id, or ''.
 */
export const namesAnotherStudent = (body, { studentId = '', roster = [] } = {}) => {
  const haystack = ` ${nameWords(body)} `;
  const own = (roster || []).find((record) => text(record?.id) === text(studentId));
  const ownParts = own ? studentNamePartsFromIdentity(resolveStudentIdentity(own)) : {};
  for (const record of roster || []) {
    if (!record || text(record.id) === text(studentId)) continue;
    const parts = studentNamePartsFromIdentity(resolveStudentIdentity(record));
    const first = nameWords(parts.firstName);
    const last = nameWords(parts.lastName);
    if (first.length < 2 || last.length < 2) continue;
    // A sibling in the class shares a last name; the same full name is the same words.
    if (first === nameWords(ownParts.firstName) && last === nameWords(ownParts.lastName)) continue;
    if (haystack.includes(` ${first} ${last} `) || haystack.includes(` ${last} ${first} `)) return text(record.id);
  }
  return '';
};

/**
 * What the teacher is about to send, checked: `{ subject, body }` cleaned,
 * or a refusal a teacher can read. Length is the channel's; a text has no
 * subject of its own (the purpose's is kept for the log).
 */
export const validateOutreachMessage = ({ channel, subject = '', body = '', studentId = '', roster = [], profile = DEFAULT_DISTRICT_OUTREACH } = {}) => {
  const limits = profile.channels[channel];
  if (!limits?.enabled) refuse('That way of sending is not available.', 'invalid-argument');
  const clean = String(body ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').trim();
  if (!clean) refuse('The message is empty.', 'invalid-argument');
  if (clean.length > limits.maxLength) refuse(`The message is ${clean.length} characters. The most is ${limits.maxLength}.`, 'invalid-argument');
  const other = namesAnotherStudent(clean, { studentId, roster });
  if (other) refuse('The message names another student of this class. A family is sent only their own child\'s information.', 'invalid-argument');
  return { subject: oneLine(subject, limits.subjectMaxLength || 150), body: clean };
};

/* ------------------------------------------------------------ identity of a send */

export const OUTREACH_DRAFT_ID = /^[A-Za-z0-9_-]{8,64}$/;

/** One compose of one student's message: pressing Send twice is one message. */
export const outreachMessageKey = ({ classId, studentId, draftId }) => `outreach|${text(classId)}|${text(studentId)}|${text(draftId)}`;

/* ------------------------------------------------------------ Parent Contacts, for an email */

/**
 * The Parent Contacts record for an email the teacher sent from their own
 * mail and confirmed here, with the fields a hand-typed contact has
 * (parentContactStore.recordParentContact). A text's record is written by the
 * queue when SchoolStatus confirms it (familyMessages.mjs
 * parentContactForFamilyMessage). `createdAtServer` is added by the caller.
 */
export const parentContactForOutreachEmail = ({ teacherEmail, classId, classPeriod = '', studentId, studentName = '', purpose, category, subject = '', body = '', sentAtMs, profile = DEFAULT_DISTRICT_OUTREACH }) => {
  const teacher = text(teacherEmail).toLowerCase();
  const kept = profile.logging.keepBody ? `\nSubject: ${text(subject)}\n${text(body)}` : ` ${text(subject)}`;
  return {
    schemaVersion: 1,
    studentId: text(studentId),
    studentName: text(studentName),
    classId: text(classId) || null,
    classPeriod: text(classPeriod) || null,
    occurredAt: new Date(sentAtMs).toISOString(),
    method: 'email',
    category: allowedContactCategory(purpose, category),
    notes: `Sent from the teacher's own email (the teacher confirmed it).${kept}`.slice(0, 2000),
    outcome: 'Family message sent',
    followUpDate: null,
    recordType: 'contact',
    parentContactId: null,
    createdByEmail: teacher,
    originTeacherEmail: teacher,
    originClassId: text(classId) || null,
    authorizedTeacherEmails: [teacher],
    createdAt: new Date(sentAtMs).toISOString(),
  };
};

export { OUTREACH_CHANNELS, OUTREACH_PURPOSE_IDS };

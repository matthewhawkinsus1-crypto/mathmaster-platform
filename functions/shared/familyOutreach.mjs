// A QUICK MESSAGE TO A STUDENT'S FAMILY, WITH THE STUDENT'S PLAN
// (owner 2026-12-08; docs/plans/2026-12-08-family-message-creator.md).
//
// The teacher picks a student and a purpose; this drafts the message. The
// part that matters most is the plan: the work MathMaster already recommends
// to the student, each with its due date.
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
// DATES ARE ABSOLUTE. A queued text can wait days before it is sent, so a
// draft never says "today", "tomorrow" or "right now": every date is a
// weekday and a date ("Fri, Dec 11"), and the grade is "as of" the day it
// was read.
//
// A TEXT IS ONE LINE. SchoolStatus has only ever been sent one-line texts,
// and the extension types the body into its box, where a line break could be
// counted differently or act as Enter. A text draft has no line break, and
// `validateOutreachMessage` refuses one in an edited text. An email may have
// as many lines as it likes.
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
// Any line break a browser, a paste or a phone can put in a text.
const LINE_BREAK = /[\n\r\v\f\u0085\u2028\u2029]/;
/** Whether a text has a line break anywhere (a SchoolStatus text is one line). */
export const hasLineBreak = (value) => LINE_BREAK.test(String(value ?? ''));
/** A text on one line: every run of line breaks (and the spaces round it) is one space. */
export const oneLineText = (value) => String(value ?? '').replace(/[ \t]*[\n\r\v\f\u0085\u2028\u2029]+[ \t]*/g, ' ').trim();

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
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);
  } catch {
    // Not a time a calendar has: no date is said.
    return '';
  }
};

/** The district's day at `now`: the day a draft is made on. */
export const outreachDayKey = (now, profile = DEFAULT_DISTRICT_OUTREACH) => zonedKey(now, profile.timeZone);

const LATE_PASS_KIND = 'latePass';
const dayKey = (value) => (/^\d{4}-\d{2}-\d{2}$/.test(text(value)) ? text(value) : null);
const namesOr = (names) => (names.length <= 2 ? names.join(' or ') : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`);

// One step of the student's plan, in a family's words. The label is the one
// the student sees, so a parent and a student are talking about the same
// thing; only the kind of work is said plainly.
const stepOf = (move) => {
  const label = text(move?.label) || 'Assignment';
  const raised = (Array.isArray(move?.raises) ? move.raises : []).map((raise) => text(raise?.name)).filter(Boolean);
  let words = label;
  const latePass = move.kind === LATE_PASS_KIND;
  if (latePass) words = `Use a Late Pass to reopen ${label}`;
  else if (move.kind === 'recovery') words = `Second try: ${raised[0] || label}`;
  else if (move.needs && Number(move.needs.more) >= 1 && Array.isArray(move.needs.of) && move.needs.of.length) {
    words = `${label}: finish ${Math.floor(move.needs.more)} of ${namesOr(move.needs.of.map(text).filter(Boolean))}`;
  }
  return {
    key: text(move.key),
    kind: text(move.kind),
    label: words,
    // The card's own date for the step; null when the card shows none. For
    // work: the last day it counts (the late window's end when there is one).
    // For a Late Pass step it is NOT the lesson's: it is the day the
    // student's Late Passes end (functions/lib/latePassSteps.js), and is
    // said that way, as the student's card says it.
    closes: dayKey(move.closes),
    // The work's own due date (myTeamsMoves.mjs `due`); null for a Late Pass
    // step and for a second try.
    due: latePass ? null : dayKey(move.due),
    // The most a make-up or second try counts for: "counts up to 70".
    cap: isNumber(move.cap) ? move.cap : null,
  };
};

/*
 * WHY THERE IS NO PLAN, IN THE TEACHER'S WORDS. The student's card says why
 * in the student's voice ("Your class is not connected…",
 * myTeamsGrades.mjs NOTHING_TO_SHOW). The teacher is shown the same fact
 * about the student, with what to do about it. Keyed as NOTHING_TO_SHOW is.
 * Never in a message.
 */
export const NO_PLAN_REASON = 'There is no gradebook plan for this student right now.';
export const TEACHER_PLAN_REASONS = Object.freeze({
  NO_RECORD: 'No gradebook grades are available for this student\'s account.',
  NO_DISTRICT_ID: 'This student has no district ID on file, so their gradebook plan cannot be read. Add it on the roster.',
  SHARED_DISTRICT_ID: 'This student\'s district ID is also on another account. Check it on the roster before a plan can be shown.',
  NO_CLASS: 'This student is not in a class yet.',
  NOT_LINKED: 'This class is not linked to the gradebook yet, so there is no plan to add.',
  NOT_READ: 'This class\'s gradebook has not been read into MathMaster yet, so there is no plan to add.',
  NO_ROW: 'This student was not on the gradebook list for this class the last time it was read.',
  SEVERAL_ROWS: 'This student is on more than one gradebook list for this class. Check the class\'s linked sections.',
});
/**
 * The teacher's sentence for the card's own (`nothingToShow`: NOTHING_TO_SHOW).
 * A sentence it does not know is never passed on: it may be in the student's
 * voice.
 */
export const teacherPlanReason = (studentSentence, nothingToShow = {}) => {
  const code = Object.keys(nothingToShow || {}).find((key) => text(nothingToShow[key]) === text(studentSentence) && text(studentSentence));
  return TEACHER_PLAN_REASONS[code] || NO_PLAN_REASON;
};

/**
 * The plan a family message carries, read off one class of the answer the
 * student's own card gets (`answer.classes[0]`), or `{ available: false,
 * reason }` when there is no answer to read. `reason` is for the teacher's
 * screen, in the teacher's words (`teacherPlanReason`), never for the message.
 */
export const familyPlanOf = (answer, { reason = '' } = {}) => {
  if (!answer || typeof answer !== 'object') {
    return { available: false, reason: text(reason) || NO_PLAN_REASON, average: null, asOf: null, missing: 0, steps: [] };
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

/*
 * THE DATE BESIDE A STEP, always a weekday and a date, never "today":
 *   work, due date not passed          "due Fri, Dec 11"
 *   due date passed, late work open    "late work accepted until Wed, Dec 16"
 *   a Late Pass step                   "Late Passes end Fri, Dec 18": the
 *                                      card's date is when the student's
 *                                      passes end, not when the lesson does
 * The word "closes" is never used. `today` (the district's day when the
 * draft is made) only decides between the first two.
 */
export const stepWhen = (step, { today = '' } = {}) => {
  if (step.kind === LATE_PASS_KIND) return step.closes ? `Late Passes end ${familyDayWords(step.closes)}` : '';
  const due = step.due || step.closes;
  if (!due) return '';
  const lateUntil = step.closes && step.closes > due ? step.closes : null;
  if (today && due < today) return lateUntil ? `late work accepted until ${familyDayWords(lateUntil)}` : `was due ${familyDayWords(due)}`;
  return `due ${familyDayWords(due)}`;
};

const stepLine = (step, { today, long }) => {
  const when = stepWhen(step, { today });
  if (!long) return when ? `${step.label} (${when})` : step.label;
  const cap = step.cap !== null ? ` It counts up to ${Math.round(step.cap)}.` : '';
  return `${step.label}${when ? `: ${when}.` : '.'}${cap}`;
};

// The day the grade was read, never "right now": the text may be read days later.
const gradeSentence = ({ first, plan, profile, long }) => {
  if (!profile.plan.showAverage || !plan?.available || !isNumber(plan.average)) return '';
  // '' for anything that is not a date: the sentence is then said without one.
  const asOf = familyDayWords(zonedKey(plan.asOf, profile.timeZone));
  return long
    ? `${first}'s grade in ${profile.gradebook.familyName} is ${plan.average}${asOf ? ` (as of ${asOf})` : ''}.`
    : `${first}'s grade is ${plan.average}${asOf ? ` as of ${asOf}` : ''}.`;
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
  const lines = steps.map((step) => stepLine(step, { today, long }));
  const none = includePlan && !steps.length ? noSteps({ purpose, first }) : '';
  const help = tutoring && settings.tutoring && (purpose === 'plan' || purpose === 'missingWork') ? `Tutoring: ${settings.tutoring}.`.replace(/\.\.$/, '.') : '';
  const required = text(profile.requiredWording[channel]);
  if (!long) {
    // ONE LINE (see the top of this file): sentences joined by a space, the
    // steps by "; ". Not numbered: the student's own labels often start with
    // a number ("1. Practice").
    return oneLineText([
      who,
      open,
      lines.length ? `${stepsIntro({ purpose, first, long })} ${lines.join('; ')}.` : '',
      none,
      help,
      purpose === 'goodNews' ? '' : 'Please reply with any questions.',
      required,
    ].filter(Boolean).join(' '));
  }
  // A dash, not a number, for the same reason.
  const list = lines.map((line) => `- ${line}`);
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
 *   includePlan (default: the purpose's own), profile, now, timeZone (the
 *   district's, from the profile)
 */
export const draftFamilyMessage = ({
  purpose: purposeId = 'plan', channel = OUTREACH_CHANNELS.TEXT, student = {}, classLabel = '', settings = {}, plan = null, includePlan = null,
  profile = DEFAULT_DISTRICT_OUTREACH, now = Date.now(), timeZone = profile.timeZone,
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
    steps: steps.map((step) => ({ label: step.label, closes: step.closes, due: step.due, when: stepWhen(step, { today: common.today }) })),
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

/*
 * A FAMILY READS ONLY ABOUT THEIR OWN CHILD.
 *
 * `otherStudentNamed` finds another student of the class in a message, by
 *   - first AND last name, in either order ("Sam Rivera", "Rivera, Sam"), or
 *   - FIRST NAME ALONE, as a whole word, in any letter case ("sam",
 *     "Sam's"). Drafts use first names only, so this is the mistake a
 *     teacher would really make: the wrong child's name in a message.
 *
 * A first name alone is NOT counted when it is
 *   - also a common English word (COMMON_WORD_NAMES: "Will", "Grace",
 *     "May", "Mark", and the month and weekday short forms a draft itself
 *     writes, "Jan", "Sun"). "Jordan will bring it in May" names no one;
 *   - the same as one of this student's own names (two students called
 *     Jordan; a student whose last name is a classmate's first);
 *   - a word of `ignore`: the name the teacher signs with and the class's
 *     label, which every draft carries ("Ms. Jordan", "Period 3").
 * Such a classmate is still found by first and last name together.
 *
 * It errs toward stopping: a first name that is also a parent's or a place's
 * is reported, and the teacher rewords. Returns
 * `{ studentId, name, by: 'fullName' | 'firstName' }` or null. `name` is for
 * the teacher's screen only.
 */
const COMMON_WORD_NAMES = new Set((
  // Short words, and the month and weekday forms a draft writes.
  'an my do so be go no am us we me he it or to in on at by if of up as is '
  + 'jan feb mar apr may jun jul aug sep sept oct nov dec mon tue tues wed thu thur thurs fri sat sun '
  + 'april june august summer autumn winter spring sunday monday tuesday wednesday thursday friday saturday '
  // First names that are ordinary words in a sentence. Names that are
  // almost only names (Max is kept for "the max"; Jack, Sam, Tom are not
  // here) stay checked.
  + 'will grace hope faith joy mark art bill rose chase hunter miles rich drew frank dawn eve ivy lily daisy '
  + 'violet olive ruby pearl amber crystal jade sky river brook lake forest reed clay cliff dale glen lane major '
  + 'king prince princess queen duke earl baron bishop dean judge justice honor mercy patience charity harmony '
  + 'melody serenity trinity heaven genesis journey precious miracle treasure star sunny stormy rain holly hazel '
  + 'sage ginger penny buck chance chip colt guy max stone fern iris misty candy honey love lucky royal legend '
  + 'blessing promise true noble loyal sincere unique essence diamond sterling cash ace champ chief general sir '
  + 'lady page case gray grey brown green white black young long short strong wise bright early little small '
  + 'best good wood woods hill field marsh ford banks bell blue storm west north south east ash bay bee bud cat '
  + 'dot gale jewel job lark merry poppy rocky rod echo ever haven lyric poet reign rebel saint story zen angel '
  + 'christian destiny '
  // Words every draft carries.
  + 'the and for not you all can her his has had one our out day get him how its let new now old see two way who '
  + 'grade grades plan pass late lesson unit test review practice hello thank thanks teacher math reply work class '
  + 'period tutoring step steps second try make help please family student'
).split(/\s+/).filter(Boolean));

// A name or a message as lower-case words: accents and punctuation dropped,
// a possessive read as the name ("Sam's" is "sam"; "D'Angelo" is "dangelo").
const nameWords = (value) => text(value).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/['’`]s\b/g, '').replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export const otherStudentNamed = (body, { studentId = '', roster = [], ignore = [] } = {}) => {
  const haystack = ` ${nameWords(body)} `;
  const idOf = (record) => text(record?.id || record?.studentId);
  const partsOf = (record) => {
    const parts = studentNamePartsFromIdentity(resolveStudentIdentity(record));
    return { first: nameWords(parts.firstName), last: nameWords(parts.lastName), name: [text(parts.firstName), text(parts.lastName)].filter(Boolean).join(' ') };
  };
  const ownRecord = (roster || []).find((record) => record && idOf(record) === text(studentId));
  const own = ownRecord ? partsOf(ownRecord) : { first: '', last: '' };
  const others = (roster || []).filter((record) => record && idOf(record) !== text(studentId)).map((record) => ({ studentId: idOf(record), ...partsOf(record) }));
  for (const other of others) {
    if (other.first.length < 2 || other.last.length < 2) continue;
    // A sibling in the class shares a last name; the same full name is the same words.
    if (other.first === own.first && other.last === own.last) continue;
    if (haystack.includes(` ${other.first} ${other.last} `) || haystack.includes(` ${other.last} ${other.first} `)) return { studentId: other.studentId, name: other.name, by: 'fullName' };
  }
  const skipped = new Set([...`${own.first} ${own.last}`.split(' '), ...(ignore || []).flatMap((entry) => nameWords(entry).split(' '))].filter(Boolean));
  for (const other of others) {
    if (other.first.length < 2 || other.first === own.first) continue;
    // A one-word first name that is also a word, or this student's, or the teacher's.
    if (!other.first.includes(' ') && (COMMON_WORD_NAMES.has(other.first) || skipped.has(other.first))) continue;
    if (haystack.includes(` ${other.first} `)) return { studentId: other.studentId, name: other.name, by: 'firstName' };
  }
  return null;
};

/** The id of another student of the class the message names, or ''. */
export const namesAnotherStudent = (body, options = {}) => otherStudentNamed(body, options)?.studentId || '';

/** What the teacher is told when a message names another student. */
export const otherStudentMessage = (other) => `This message names another student of this class${other?.name ? ` (${other.name})` : ''}. A family is sent only their own child's information. Take the name out to send it.`;

/**
 * What the teacher is about to send, checked: `{ subject, body }` cleaned,
 * or a refusal a teacher can read. Length is the channel's; a text has no
 * subject of its own (the purpose's is kept for the log).
 *
 * A TEXT IS ONE LINE: any line break in it is refused here, on the server,
 * so an edited body cannot put one into the SchoolStatus queue (the top of
 * this file says why). An email keeps its lines.
 *
 * `ignore`: the teacher's sign-off name and the class's label (see
 * `otherStudentNamed`). `flagOtherStudent`: for an email the teacher says
 * has ALREADY gone, another student's name does not refuse it (the contact
 * must still be recorded); the answer carries `otherStudent` instead.
 */
export const validateOutreachMessage = ({ channel, subject = '', body = '', studentId = '', roster = [], ignore = [], flagOtherStudent = false, profile = DEFAULT_DISTRICT_OUTREACH } = {}) => {
  const limits = profile.channels[channel];
  if (!limits?.enabled) refuse('That way of sending is not available.', 'invalid-argument');
  const isText = channel === OUTREACH_CHANNELS.TEXT;
  const clean = isText ? String(body ?? '').trim() : String(body ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').trim();
  if (!clean) refuse('The message is empty.', 'invalid-argument');
  if (isText && hasLineBreak(clean)) refuse('A text is sent as one line. Take the line breaks out.', 'invalid-argument');
  if (clean.length > limits.maxLength) refuse(`The message is ${clean.length} characters. The most is ${limits.maxLength}.`, 'invalid-argument');
  const cleanSubject = oneLine(subject, limits.subjectMaxLength || 150);
  // An email's subject is read by the family too.
  const other = otherStudentNamed(isText ? clean : `${cleanSubject}\n${clean}`, { studentId, roster, ignore });
  if (other && !flagOtherStudent) refuse(otherStudentMessage(other), 'invalid-argument');
  return { subject: cleanSubject, body: clean, ...(other ? { otherStudent: other } : {}) };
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
export const OUTREACH_EMAIL_FLAGGED_OUTCOME = 'Family message sent (check: it may name another student)';
export const OUTREACH_EMAIL_FLAG_NOTE = 'CHECK THIS EMAIL: it may name another student of the class.';
export const parentContactForOutreachEmail = ({ teacherEmail, classId, classPeriod = '', studentId, studentName = '', purpose, category, subject = '', body = '', sentAtMs, namesOtherStudent = false, profile = DEFAULT_DISTRICT_OUTREACH }) => {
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
    // THE FLAG. The email had already gone when this was recorded, so one
    // that seems to name another student is recorded all the same, and
    // marked where the history, the export and the principal report show
    // it: in the outcome and at the head of the notes. (No new field: the
    // record keeps exactly the fields a hand-typed contact has.)
    notes: `${namesOtherStudent ? `${OUTREACH_EMAIL_FLAG_NOTE} ` : ''}Sent from the teacher's own email (the teacher confirmed it).${kept}`.slice(0, 2000),
    outcome: namesOtherStudent ? OUTREACH_EMAIL_FLAGGED_OUTCOME : 'Family message sent',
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

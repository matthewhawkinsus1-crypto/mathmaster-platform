/*
 * "MESSAGE A FAMILY": WHAT THE SCREEN WORKS OUT FOR ITSELF
 * (docs/plans/2026-12-08-family-message-creator.md).
 *
 * The server drafts every message and the plan in it
 * (functions/lib/familyOutreach.js); this holds only what a screen does with
 * a draft: who is ticked, the count under a text box and what stops it from
 * going (too long, a line break in a text, another student's name), the link
 * that opens the teacher's own mail, the words for where a queued text
 * stands, and when to look again at one that is on its way.
 *
 * IT WORKS OUT NO GRADE AND NO STEP. "Below passing" is read off the class
 * Outlook's own rows (getClassTeamsOutlook); a draft's plan is shown as the
 * server sent it.
 *
 * Pure: no React, no Firestore, no clock, timer or document of its own (the
 * screen hands them in).
 */
import { hasLineBreak, internalTermsIn, otherStudentMessage, otherStudentNamed } from '../../../functions/shared/familyOutreach.mjs';
import { compareStudentsByName, formatStudentLabel } from '../studentName.js';

const clean = (value) => String(value ?? '').trim();
const list = (value) => (Array.isArray(value) ? value : []);

export const OUTREACH_CHANNEL = Object.freeze({ TEXT: 'text', EMAIL: 'email' });

export const PURPOSE_LABELS = Object.freeze({
  plan: 'Plan to raise the grade',
  missingWork: 'Missing work',
  goodNews: 'Good news',
  note: 'A note',
});
/** Whether a purpose's draft carries the plan unless the teacher says otherwise. */
export const PURPOSE_HAS_PLAN = Object.freeze({ plan: true, missingWork: true, goodNews: false, note: false });

/** The teacher's classes, as the chooser lists them. */
export const outreachClasses = (classes) => list(classes)
  .map((entry) => ({ classId: clean(entry?.classId || entry?.id), label: clean(entry?.period || entry?.name || entry?.classId || entry?.id), name: clean(entry?.name) }))
  .filter((entry) => entry.classId);

/** One class's students, by name, as the picker lists them. */
export const outreachRoster = (students, classId) => list(students)
  .filter((entry) => clean(entry?.classId) === clean(classId) && clean(entry?.id || entry?.studentId))
  .sort(compareStudentsByName)
  .map((entry) => ({ studentId: clean(entry.id || entry.studentId), name: formatStudentLabel(entry) }));

/** The students a typed name finds. Every word typed must be in the name. */
export const filterRoster = (roster, query) => {
  const words = clean(query).toLowerCase().split(/\s+/).filter(Boolean);
  return words.length ? list(roster).filter((entry) => words.every((word) => entry.name.toLowerCase().includes(word))) : list(roster);
};

/**
 * "Below passing": the students whose gradebook average, on the class
 * Outlook's own rows, is under the passing mark. Map<studentId, average> of
 * every row that has an average, and the ids below.
 */
export const readOutlookAverages = (outlook, passing = 70) => {
  const averages = new Map(list(outlook?.rows)
    .filter((row) => clean(row?.studentId) && typeof row.average === 'number' && Number.isFinite(row.average))
    .map((row) => [clean(row.studentId), row.average]));
  return { averages, below: [...averages].filter(([, average]) => average < passing).map(([studentId]) => studentId), reason: clean(outlook?.reason) || null };
};

/** A new id for one compose of one student's message: pressing Send twice is one message. */
export const newDraftId = (random = () => Math.random()) => {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return `d-${Array.from({ length: 20 }, () => alphabet[Math.floor(random() * alphabet.length)]).join('')}`;
};

/**
 * The server's drafts as the cards the screen edits. A student the server
 * would not draft for (not in the class) is left out and counted.
 */
export const cardsFromDrafts = (answer, roster = [], { makeId = newDraftId } = {}) => {
  const names = new Map(list(roster).map((entry) => [entry.studentId, entry.name]));
  const drafted = list(answer?.drafts).filter((draft) => draft?.status === 'drafted');
  // Could not be drafted at all (the server says so for that student only).
  const failed = list(answer?.drafts).filter((draft) => draft?.status === 'failed').length;
  return {
    // Not in this class.
    skipped: list(answer?.drafts).length - drafted.length - failed,
    failed,
    cards: drafted.map((draft) => ({
      studentId: clean(draft.studentId),
      name: names.get(clean(draft.studentId)) || clean(draft.studentName) || 'Student',
      firstName: clean(draft.firstName),
      purpose: clean(answer.purpose),
      contactCategory: clean(draft.contactCategory),
      plan: draft.plan || { available: false, reason: null, average: null, steps: [] },
      // What the server drafted, kept for Reset.
      server: draft.drafts || {},
      subject: clean(draft.drafts?.email?.subject || draft.drafts?.text?.subject),
      bodies: Object.fromEntries(Object.entries(draft.drafts || {}).map(([channel, value]) => [channel, String(value?.body ?? '')])),
      draftId: makeId(),
      // draft → queued (a text) | opened → logged (an email) | refused
      status: 'draft',
      note: '',
      messageId: null,
    })),
  };
};

/** The line beside a draft, for the teacher only: where the plan came from. */
export const planLine = (plan) => {
  if (!plan?.available) return plan?.reason || 'No gradebook plan for this student right now.';
  const steps = list(plan.steps).length;
  return [
    typeof plan.average === 'number' ? `Gradebook: ${plan.average}` : 'No gradebook average yet',
    steps ? `${steps} next ${steps === 1 ? 'step' : 'steps'}` : 'no open steps',
    plan.missing ? `${plan.missing} missing` : null,
  ].filter(Boolean).join(' · ');
};

/**
 * What the teacher types into a TEXT, kept on one line as they type or paste:
 * a line break becomes a space. SchoolStatus texts are one line, and the
 * server refuses a text with a line break in it
 * (functions/shared/familyOutreach.mjs, "A TEXT IS ONE LINE").
 */
export const textBodyEdit = (value) => String(value ?? '').replace(/[ \t]*[\n\r\v\f\u0085\u2028\u2029]+[ \t]*/g, ' ');

/**
 * The count under a text box, what stops the message from going, and what to
 * warn about.
 *
 * `blocked` (with `block`, the sentence shown): empty, too long, a line break
 * in a text, or ANOTHER STUDENT'S NAME. That last check is made here, before
 * Outlook opens and before a text is queued, with the class roster the screen
 * already holds (`roster`: the class's student records; `studentId`: whose
 * message it is). For an email it is the only moment it can stop anything:
 * once Outlook is open the teacher sends from there. The server makes the
 * same check on every text (familyOutreach.mjs otherStudentNamed says what
 * counts as a name). `ignore`: the name the teacher signs with and the
 * class's label, which every draft carries.
 */
export const bodyCheck = (body, maxLength, { channel = OUTREACH_CHANNEL.EMAIL, subject = '', studentId = '', roster = null, ignore = [] } = {}) => {
  const isText = channel === OUTREACH_CHANNEL.TEXT;
  const text = (isText ? String(body ?? '') : String(body ?? '').replace(/\r\n?/g, '\n')).trim();
  const terms = internalTermsIn(text);
  const empty = !text;
  const over = text.length > maxLength;
  const lineBreak = isText && hasLineBreak(text);
  // An email's subject is read by the family too.
  const other = roster && studentId ? otherStudentNamed(isText ? text : `${clean(subject)}\n${text}`, { studentId, roster, ignore }) : null;
  const block = empty ? 'The message is empty.'
    : over ? `The message is ${text.length} characters. The most is ${maxLength}.`
      : lineBreak ? 'A text is sent as one line. Take the line breaks out.'
        : other ? otherStudentMessage(other) : '';
  return {
    length: text.length,
    maxLength,
    empty,
    over,
    lineBreak,
    // Which other student of the class the message names (for the teacher only), or null.
    otherStudent: other ? { studentId: other.studentId, name: other.name } : null,
    blocked: Boolean(block),
    block,
    count: `${text.length} of ${maxLength}`,
    // A warning, never a block: the words are the teacher's.
    warning: terms.length ? `A family may not know: ${terms.join(', ')}.` : '',
  };
};

/**
 * The link that opens the teacher's own mail with the subject and the words
 * filled in. The teacher chooses the recipient and presses Send there.
 * `opensIn`: 'outlookWeb' (the district's compose address) or 'mailto'.
 */
export const composeLink = ({ opensIn = 'outlookWeb', composeUrl = '', subject = '', body = '' } = {}) => {
  const query = `subject=${encodeURIComponent(clean(subject))}&body=${encodeURIComponent(String(body ?? '').replace(/\r\n?/g, '\n').trim())}`;
  if (opensIn === 'mailto' || !clean(composeUrl).startsWith('https://')) return `mailto:?${query}`;
  return `${clean(composeUrl)}${clean(composeUrl).includes('?') ? '&' : '?'}${query}`;
};

const namesOf = (names) => (names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

/** "Mon, Dec 7" for a time, in the district's time zone (the browser's when none is given or known). */
export const textDay = (atMs, timeZone = '') => {
  if (typeof atMs !== 'number' || !Number.isFinite(atMs)) return '';
  const words = (zone) => new Intl.DateTimeFormat('en-US', { ...(zone ? { timeZone: zone } : {}), weekday: 'short', month: 'short', day: 'numeric' }).format(atMs);
  try { return words(clean(timeZone)); } catch { try { return words(''); } catch { return ''; } }
};

/**
 * The last text that went to each student's family, among the texts the
 * screen lists: Map<studentId, sentAtMs>. Only `sent` ones (SchoolStatus
 * showed it, or the teacher said it went).
 */
export const lastTextSent = (messages) => {
  const last = new Map();
  list(messages).forEach((message) => {
    const at = message?.state === 'sent' && typeof message.sentAtMs === 'number' ? message.sentAtMs : null;
    const studentId = clean(message?.studentId);
    if (at !== null && studentId && at > (last.get(studentId) ?? -Infinity)) last.set(studentId, at);
  });
  return last;
};

/**
 * The one confirm before a batch of texts is queued. `messages`: the texts
 * the screen lists. A family that was already texted in those days is named
 * with the date, so a second text to it is a choice and not a slip.
 */
export const sendConfirm = ({ cards = [], textMode = 'off', classLabel = '', messages = [], timeZone = '' } = {}) => {
  const names = cards.map((card) => card.name);
  const count = names.length;
  const last = lastTextSent(messages);
  const before = cards.filter((card) => last.has(card.studentId)).map((card) => ({ name: card.name, day: textDay(last.get(card.studentId), timeZone) })).filter((entry) => entry.day);
  const already = count === 1 && before.length === 1
    ? [`A text went to this family on ${before[0].day}.`]
    : [
      ...before.slice(0, 6).map((entry) => `A text went to the family of ${entry.name} on ${entry.day}.`),
      ...(before.length > 6 ? [`A text also went to ${before.length - 6} more of these families in the last days.`] : []),
    ];
  return {
    title: `Send ${count} ${count === 1 ? 'text' : 'texts'}?`,
    // The families who would be getting a second text.
    already,
    lines: [
      `To the ${count === 1 ? 'family' : 'families'} of ${count <= 6 ? namesOf(names) : `${count} students`}${classLabel ? ` (${classLabel})` : ''}.`,
      ...already,
      'Each parent or guardian SchoolStatus can text gets one text, from your SchoolStatus, sent by the MathMaster extension.',
      textMode === 'test'
        ? 'Test mode: only the test students are sent to, and the extension asks you to confirm each message.'
        : 'This reaches real families. It cannot be taken back once it is sent.',
    ],
    yes: `Send ${count} ${count === 1 ? 'text' : 'texts'}`,
  };
};

/** What became of each text the teacher pressed Send on (sendTexts' results). */
export const TEXT_RESULT_WORDS = Object.freeze({
  queued: 'Waiting for the extension to send it.',
  alreadyQueued: 'Already waiting to send.',
  inFlight: 'Not sent: an earlier text to this family is not settled yet.',
  testModeSkipped: 'Not sent: test mode only texts the test students.',
  noDistrictId: 'Not sent: no district ID on file, so SchoolStatus cannot find the student.',
  notOnRoster: 'Not sent: the student is not in this class.',
  refused: 'Not sent.',
});

/**
 * Where a queued text stands, in words, and what the teacher can do about it.
 * `needsTeacher`: it may have reached the family and only the teacher can
 * say; until they do, no new text goes to that family. The buttons are the
 * Discipline Tracker's own ("It was sent", "Send again").
 */
export const messageStateView = (message) => {
  const state = clean(message?.state);
  // Queued for more than 3 days: nothing will send it, and it holds back nothing.
  const expired = state === 'queued' && message?.expired === true;
  const words = expired ? 'Not sent: it waited more than 3 days' : {
    queued: 'Waiting for the extension',
    claimed: 'Sending',
    sending: 'Sending',
    sent: 'Sent',
    failed: 'Not sent',
    unknown: 'Check SchoolStatus',
    cancelled: 'Cancelled',
  }[state] || state;
  const tone = expired ? 'bad' : { sent: 'ok', failed: 'bad', unknown: 'warn', cancelled: 'bad', claimed: 'busy', sending: 'busy' }[state] || 'wait';
  const actions = {
    queued: [['cancel', 'Cancel']],
    failed: [['requeue', 'Send again']],
    cancelled: [['requeue', 'Send again']],
    // It may have reached the family: the teacher looks, then chooses.
    unknown: [['markSent', 'It was sent'], ['requeue', 'Send again']],
  }[state] || [];
  return {
    state, words, tone, actions: actions.map(([id, label]) => ({ id, label })),
    inFlight: !expired && ['queued', 'claimed', 'sending'].includes(state),
    ...(state === 'unknown' ? { needsTeacher: true } : {}),
    ...(expired ? { expired: true } : {}),
  };
};

/** The texts that need the teacher to settle them, first; the rest as they came (newest first). */
export const messagesForList = (messages) => {
  const all = list(messages);
  const needs = all.filter((message) => messageStateView(message).needsTeacher);
  return [...needs, ...all.filter((message) => !needs.includes(message))];
};

/** What the screen says above the list while a text waits to be settled; '' when none does. */
export const settleNotice = (messages) => {
  const count = list(messages).filter((message) => messageStateView(message).needsTeacher).length;
  if (!count) return '';
  return `${count === 1 ? '1 text' : `${count} texts`} may or may not have been sent. Look in SchoolStatus, then choose "It was sent" or "Send again" for ${count === 1 ? 'it' : 'each'} below. Until then, no new text goes to ${count === 1 ? 'that family' : 'those families'}.`;
};

/* ------------------------------------------------------------ looking again while a text is on its way */

/** The texts to ask about again: only those still on their way. */
export const messagesToWatch = (messages) => list(messages).filter((message) => messageStateView(message).inFlight).map((message) => clean(message.id)).filter(Boolean);

/** Changes only when a watched text changes state: a reason to start the waits over. */
export const inFlightKey = (messages) => list(messages).filter((message) => messageStateView(message).inFlight).map((message) => `${clean(message.id)}:${clean(message.state)}`).sort().join(',');

/** The list with the newer answer for each text in `updates` (matched by id); the rest untouched. */
export const mergeMessages = (messages, updates) => {
  const newer = new Map(list(updates).filter((message) => clean(message?.id)).map((message) => [clean(message.id), message]));
  return list(messages).map((message) => newer.get(clean(message.id)) || message);
};

/** How long to wait before each look: 5 seconds, then 15, then every minute. */
export const OUTREACH_POLL_DELAYS = Object.freeze([5000, 15000, 60000]);
export const pollDelay = (looksSoFar, delays = OUTREACH_POLL_DELAYS) => delays[Math.min(Math.max(0, Math.floor(looksSoFar) || 0), delays.length - 1)];

/**
 * LOOK AGAIN WHILE A TEXT IS ON ITS WAY, and cost little doing it.
 *   - only while the page is visible: a hidden tab asks nothing, and asks at
 *     once when it is shown again;
 *   - less and less often: 5 s, 15 s, then every 60 s (`pollDelay`);
 *   - not at all once nothing is on its way: the screen starts this only
 *     while `inFlightKey(messages)` is not empty, and stops it when it is.
 * `poll()` asks the server (for the watched texts only). The screen hands in
 * the timers, `visible()` and `onVisibility(listener) -> stop listening`.
 * Returns the function that stops it.
 */
export const startOutreachPolling = ({ poll, visible, onVisibility, setTimer, clearTimer, delays = OUTREACH_POLL_DELAYS }) => {
  let looks = 0;
  let timer = null;
  let stopped = false;
  const wait = () => { timer = setTimer(() => look(), pollDelay(looks, delays)); };
  // `counted`: a look that came after a wait makes the next wait longer.
  async function look(counted = true) {
    timer = null;
    if (stopped || !visible()) return;
    if (counted) looks += 1;
    try { await poll(); } catch { /* the next look catches up */ }
    if (!stopped && visible() && timer === null) wait();
  }
  const unlisten = onVisibility(() => {
    if (stopped) return;
    if (timer !== null) { clearTimer(timer); timer = null; }
    // Shown again: look now, and start the waits over (5 s, 15 s, 60 s).
    if (visible()) { looks = 0; look(false); }
  });
  if (visible()) wait();
  return () => {
    stopped = true;
    if (timer !== null) clearTimer(timer);
    unlisten?.();
  };
};

/** The banner for the SchoolStatus switch; null when texts are live. */
export const textModeBanner = (textMode) => {
  if (textMode === 'live') return null;
  if (textMode === 'test') return { tone: 'warn', text: 'Texts are in test mode: only the test students can be texted, and the extension asks you to confirm each one. Email is not affected.' };
  return { tone: 'off', text: 'Texts through SchoolStatus are turned off. You can still send by email.' };
};

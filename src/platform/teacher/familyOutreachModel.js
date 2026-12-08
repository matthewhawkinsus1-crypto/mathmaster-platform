/*
 * "MESSAGE A FAMILY": WHAT THE SCREEN WORKS OUT FOR ITSELF
 * (docs/plans/2026-12-08-family-message-creator.md).
 *
 * The server drafts every message and the plan in it
 * (functions/lib/familyOutreach.js); this holds only what a screen does with
 * a draft: who is ticked, the count under a text box, the link that opens the
 * teacher's own mail, and the words for where a queued text stands.
 *
 * IT WORKS OUT NO GRADE AND NO STEP. "Below passing" is read off the class
 * Outlook's own rows (getClassTeamsOutlook); a draft's plan is shown as the
 * server sent it.
 *
 * Pure: no React, no Firestore, no clock of its own.
 */
import { internalTermsIn } from '../../../functions/shared/familyOutreach.mjs';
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
  return {
    skipped: list(answer?.drafts).length - drafted.length,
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

/** The count under a text box, and what to warn about. */
export const bodyCheck = (body, maxLength) => {
  const text = String(body ?? '').replace(/\r\n?/g, '\n').trim();
  const terms = internalTermsIn(text);
  return {
    length: text.length,
    maxLength,
    empty: !text,
    over: text.length > maxLength,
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

/** The one confirm before a batch of texts is queued. */
export const sendConfirm = ({ cards = [], textMode = 'off', classLabel = '' } = {}) => {
  const names = cards.map((card) => card.name);
  const count = names.length;
  return {
    title: `Send ${count} ${count === 1 ? 'text' : 'texts'}?`,
    lines: [
      `To the ${count === 1 ? 'family' : 'families'} of ${count <= 6 ? namesOf(names) : `${count} students`}${classLabel ? ` (${classLabel})` : ''}.`,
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
  inFlight: 'Not sent: a message to this family is still on its way.',
  testModeSkipped: 'Not sent: test mode only texts the test students.',
  noDistrictId: 'Not sent: no district ID on file, so SchoolStatus cannot find the student.',
  notOnRoster: 'Not sent: the student is not in this class.',
  refused: 'Not sent.',
});

/** Where a queued text stands, in words, and what the teacher can do about it. */
export const messageStateView = (message) => {
  const state = clean(message?.state);
  const words = {
    queued: 'Waiting for the extension',
    claimed: 'Sending',
    sending: 'Sending',
    sent: 'Sent',
    failed: 'Not sent',
    unknown: 'Check SchoolStatus',
    cancelled: 'Cancelled',
  }[state] || state;
  const tone = { sent: 'ok', failed: 'bad', unknown: 'warn', cancelled: 'bad', claimed: 'busy', sending: 'busy' }[state] || 'wait';
  const actions = {
    queued: [['cancel', 'Cancel']],
    failed: [['requeue', 'Send again']],
    cancelled: [['requeue', 'Send again']],
    // It may have reached the family: the teacher looks, then chooses.
    unknown: [['markSent', 'It was sent'], ['requeue', 'Send again']],
  }[state] || [];
  return { state, words, tone, actions: actions.map(([id, label]) => ({ id, label })), inFlight: ['queued', 'claimed', 'sending'].includes(state) };
};

/** The banner for the SchoolStatus switch; null when texts are live. */
export const textModeBanner = (textMode) => {
  if (textMode === 'live') return null;
  if (textMode === 'test') return { tone: 'warn', text: 'Texts are in test mode: only the test students can be texted, and the extension asks you to confirm each one. Email is not affected.' };
  return { tone: 'off', text: 'Texts through SchoolStatus are turned off. You can still send by email.' };
};

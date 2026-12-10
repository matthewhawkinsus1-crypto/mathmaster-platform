// WHAT A DISTRICT DECIDES ABOUT MESSAGES TO FAMILIES
// (docs/plans/2026-12-08-family-message-creator.md, section 6).
//
// MathMaster is starting to be offered to other districts. What differs from
// one district to the next is here, as data: which ways a message can go out,
// how long a text may be, its time zone, what families call the gradebook, the purposes a
// teacher picks from, how many steps of the plan a message carries, wording a
// district requires in every message, and what the contact log keeps.
//
// A DISTRICT IS DESCRIBED ONCE, IN ITS DISTRICT PROFILE
// (functions/shared/districtProfile.mjs). What that profile already says is
// not said again here: its time zone, its passing grade, what a family is
// told the gradebook is, and whether it has a family messaging system (and
// what that system is called) are read from it by
// `outreachChoicesFromDistrict`. The default below is the platform's own
// choice for everything, and for those four it is what a district with an
// empty profile gets (tests/platform/familyOutreach.test.mjs holds the two
// equal). A district's outreach profile is the default with its choices laid
// over it (`districtOutreachProfile(overrides)`).
// Nothing in here names a district, a school or a person, and nothing about a
// teacher (their name, their tutoring times) belongs here: that is the
// teacher's own setting (familyOutreach.mjs normalizeOutreachSettings).
//
// Not per district, on purpose: the teacher presses Send, one family reads
// about one student, and every send is logged.
//
// Pure data and one merge. No Firestore, no clock.

import { DISCIPLINE_TIME_ZONE, FAMILY_TEXT_MAX } from './disciplineTracker.mjs';

export const OUTREACH_CHANNELS = Object.freeze({ TEXT: 'text', EMAIL: 'email' });
export const OUTREACH_PURPOSE_IDS = Object.freeze(['plan', 'missingWork', 'goodNews', 'note']);
/** How an email leaves: a filled-in compose window the teacher sends. */
export const OUTREACH_EMAIL_OPENS = Object.freeze(['outlookWeb', 'mailto']);

export const DEFAULT_DISTRICT_OUTREACH = Object.freeze({
  id: 'default',
  // The district's wall clock: which day "due Fri, Dec 11" has passed on, and
  // the day a grade was read. The default is the zone the SchoolStatus queue
  // these texts ride on already keeps its days in (disciplineTracker.mjs).
  timeZone: DISCIPLINE_TIME_ZONE,
  gradebook: Object.freeze({
    // What a family calls it. Never an internal name.
    familyName: 'the gradebook',
    passing: 70,
  }),
  channels: Object.freeze({
    [OUTREACH_CHANNELS.TEXT]: Object.freeze({
      enabled: true,
      // The queue the MathMaster extension sends from the teacher's own
      // SchoolStatus (functions/lib/familyMessageOutbox.js).
      via: 'schoolStatus',
      // The district's own messaging system is named beside it, from its
      // connector (outreachChoicesFromDistrict): "Text (<its name>)".
      label: 'Text',
      // One text to each parent or guardian (owner 2026-11-27).
      maxLength: FAMILY_TEXT_MAX,
    }),
    [OUTREACH_CHANNELS.EMAIL]: Object.freeze({
      enabled: true,
      // A compose window in the teacher's own mail, which they send.
      via: 'compose',
      label: 'Email (Outlook)',
      composeUrl: 'https://outlook.office.com/mail/deeplink/compose',
      // A link can only carry so much text.
      maxLength: 1500,
      subjectMaxLength: 150,
      // MathMaster holds no family address: the teacher enters it.
      recipient: 'teacherEnters',
    }),
  }),
  purposes: OUTREACH_PURPOSE_IDS,
  plan: Object.freeze({ stepsInText: 3, stepsInEmail: 5, showAverage: true }),
  languages: Object.freeze(['en']),
  // A line the district requires in every message of a channel ('' = none).
  requiredWording: Object.freeze({ [OUTREACH_CHANNELS.TEXT]: '', [OUTREACH_CHANNELS.EMAIL]: '' }),
  // The Parent Contact keeps the words that were sent, or only that it was.
  logging: Object.freeze({ keepBody: true }),
  batchMax: 40,
});

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const whole = (value, fallback, { min = 1, max = 100000 } = {}) => {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number >= min && number <= max ? number : fallback;
};
const timeZoneOr = (value, fallback) => {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value.trim() });
    return value.trim();
  } catch {
    return fallback;
  }
};
const words = (value, fallback, limit = 200) => (typeof value === 'string' && value.trim() ? value.trim().slice(0, limit) : fallback);

/**
 * A district's profile: the default with the district's own choices over it.
 * Anything malformed falls back to the default, so a bad setting can make a
 * message shorter or plainer, never longer than the channel allows.
 */
export const districtOutreachProfile = (overrides = {}) => {
  const base = DEFAULT_DISTRICT_OUTREACH;
  const given = isObject(overrides) ? overrides : {};
  const channel = (id) => {
    const from = base.channels[id];
    const over = isObject(given.channels?.[id]) ? given.channels[id] : {};
    const via = words(over.via, from.via, 40);
    return Object.freeze({
      ...from,
      enabled: typeof over.enabled === 'boolean' ? over.enabled : from.enabled,
      via,
      label: words(over.label, from.label, 60),
      // A district may shorten a message, or lengthen an email. A text sent
      // through SchoolStatus never grows past one SchoolStatus text.
      maxLength: id === OUTREACH_CHANNELS.TEXT
        ? Math.min(whole(over.maxLength, from.maxLength, { min: 120, max: 1600 }), via === 'schoolStatus' ? FAMILY_TEXT_MAX : 1600)
        : whole(over.maxLength, from.maxLength, { min: 200, max: 6000 }),
      ...(id === OUTREACH_CHANNELS.EMAIL ? {
        composeUrl: /^https:\/\//.test(String(over.composeUrl || '')) ? String(over.composeUrl).slice(0, 300) : from.composeUrl,
        subjectMaxLength: whole(over.subjectMaxLength, from.subjectMaxLength, { min: 20, max: 250 }),
        recipient: words(over.recipient, from.recipient, 40),
      } : {}),
    });
  };
  const purposes = Array.isArray(given.purposes) ? OUTREACH_PURPOSE_IDS.filter((id) => given.purposes.includes(id)) : [];
  return Object.freeze({
    id: words(given.id, base.id, 60),
    timeZone: timeZoneOr(given.timeZone, base.timeZone),
    gradebook: Object.freeze({
      familyName: words(given.gradebook?.familyName, base.gradebook.familyName, 60),
      passing: whole(given.gradebook?.passing, base.gradebook.passing, { min: 1, max: 100 }),
    }),
    channels: Object.freeze({ [OUTREACH_CHANNELS.TEXT]: channel(OUTREACH_CHANNELS.TEXT), [OUTREACH_CHANNELS.EMAIL]: channel(OUTREACH_CHANNELS.EMAIL) }),
    purposes: Object.freeze(purposes.length ? purposes : [...base.purposes]),
    plan: Object.freeze({
      stepsInText: whole(given.plan?.stepsInText, base.plan.stepsInText, { min: 1, max: 5 }),
      stepsInEmail: whole(given.plan?.stepsInEmail, base.plan.stepsInEmail, { min: 1, max: 12 }),
      showAverage: typeof given.plan?.showAverage === 'boolean' ? given.plan.showAverage : base.plan.showAverage,
    }),
    // Only English is written and reviewed so far.
    languages: base.languages,
    requiredWording: Object.freeze({
      [OUTREACH_CHANNELS.TEXT]: words(given.requiredWording?.[OUTREACH_CHANNELS.TEXT], '', 160),
      [OUTREACH_CHANNELS.EMAIL]: words(given.requiredWording?.[OUTREACH_CHANNELS.EMAIL], '', 600),
    }),
    logging: Object.freeze({ keepBody: typeof given.logging?.keepBody === 'boolean' ? given.logging.keepBody : base.logging.keepBody }),
    batchMax: whole(given.batchMax, base.batchMax, { min: 1, max: 100 }),
  });
};

/**
 * A district's choices for family messages, read from its resolved district
 * profile: the overrides to hand `districtOutreachProfile`.
 *
 * The profile is a PARAMETER, not an import: this module is also in the
 * browser, which must not carry the district's whole profile for it. The
 * server passes `resolveDistrictProfile()` (functions/lib/familyOutreach.js).
 *
 *   textChannel     whether a text can go out: the district has a family
 *                   messaging system and its switch is on. Left out, the
 *                   profile's own `familyMessaging` switch.
 *   messagingLabel  what that system is called (its connector's label), for
 *                   the channel's name on the screen.
 */
export const outreachChoicesFromDistrict = (district, { textChannel = undefined, messagingLabel = '' } = {}) => {
  const settings = isObject(district?.settings) ? district.settings : {};
  const texts = typeof textChannel === 'boolean' ? textChannel : district?.features?.familyMessaging === true;
  const label = typeof messagingLabel === 'string' ? messagingLabel.trim() : '';
  return {
    timeZone: settings.timeZone,
    gradebook: { familyName: settings.familyGradebookName, passing: settings.passingScore },
    channels: {
      [OUTREACH_CHANNELS.TEXT]: { enabled: texts, ...(texts && label ? { label: `Text (${label})` } : {}) },
    },
  };
};

/** What the screen needs of a profile: no more than it draws. */
export const districtOutreachForScreen = (profile = DEFAULT_DISTRICT_OUTREACH) => ({
  channels: Object.values(OUTREACH_CHANNELS).filter((id) => profile.channels[id].enabled).map((id) => ({
    id,
    label: profile.channels[id].label,
    maxLength: profile.channels[id].maxLength,
    ...(id === OUTREACH_CHANNELS.EMAIL ? { composeUrl: profile.channels[id].composeUrl, subjectMaxLength: profile.channels[id].subjectMaxLength } : {}),
  })),
  purposes: [...profile.purposes],
  // For the dates the screen itself words ("A text went to this family on …").
  timeZone: profile.timeZone,
  passing: profile.gradebook.passing,
  batchMax: profile.batchMax,
});

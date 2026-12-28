/*
 * WEB LINKS THE TEACHER HAS NOT SEEN (the built-in AI audit of 2026-12-22,
 * risk 4; docs/plans/switch-ledger/notes/lesson-links.md).
 *
 * A lesson comes in as text: from MathMaster AI, pasted from another tool, or
 * from a file. A web address in it could reach students, and the class's
 * Google Classroom, with nothing said in Pre-Flight. Nobody typed it on a
 * screen, so nobody has looked at it. With the switch on, the lesson cannot be
 * created until the teacher keeps or removes each one.
 *
 *   collectLessonLinks(assignmentV5) -> [{ url, title, places: [text], removable }]
 *   linksToReview(assignmentV5, { known, kept, honorsQuestion }) -> the ones nobody has answered for
 *   removeLessonLink(value, url) -> the same value without it (posts and notes only)
 *
 * `known` is for an assignment that already exists: the links it had when the
 * review opened are not asked about again, and one that an AI adds during the
 * review is.
 *
 * Read from the lesson only: no address is opened, looked up or judged safe.
 * Pure: no React, no Firestore. Teacher-side only.
 */

import { lacksClassroom } from '../rewards/practicePassWords.js';

/** Off as shipped. Turning it on is this one line. */
export const LESSON_LINK_CHECK = false;

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

// An address with its scheme or www., or a bare name with an ending people use for sites (Google Classroom makes a link of
// either). A bare name counts only with an ending from this list, so "3.5" and "f.x" are not addresses. An e-mail address is
// not a web link: neither its name nor what follows its @ is taken for one.
const ENDINGS = 'com|org|net|edu|gov|io|co|me|ly|app|dev|info|site|online|xyz|us|uk|ru|cn|gl|be|tv|ai|biz|ca|club|de|eu|gg|link|page|shop|tk';
const ADDRESS = new RegExp(String.raw`(?:https?:\/\/|\/\/(?=[a-z0-9-]+\.[a-z])|www\.)[^\s"'<>()[\]{}\\]+`
  + String.raw`|(?<![a-z0-9-]|[a-z0-9-]\.|[a-z0-9._%+-]@)[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:${ENDINGS})(?![a-z0-9-]|[a-z0-9._%+-]*@[a-z0-9])(?:\/[^\s"'<>()[\]{}\\]*)?`, 'gi');
const trimAddress = (text) => text.replace(/[.,;:!?*_]+$/, '');
export const addressesIn = (text) => (typeof text === 'string' ? [...text.matchAll(ADDRESS)].map((match) => trimAddress(match[0])).filter(Boolean) : []);

const CLASSROOM_LINKS = 'additionalLinks';

/** The Honors question an AI adds is kept beside the lesson, not in it (separateHonorsDepthAiRepair), and Create adds it. */
export const ADDED_HONORS_QUESTION = 'The added Honors question';

const placesOf = (assignmentV5, honorsQuestion) => {
  const found = [];
  const walk = (value, place, removable) => {
    if (typeof value === 'string') addressesIn(value).forEach((url) => found.push({ url, title: '', place, removable }));
    else if (Array.isArray(value)) value.forEach((entry) => walk(entry, place, removable));
    else if (isObject(value)) Object.values(value).forEach((entry) => walk(entry, place, removable));
  };
  const { classroomIntegration: classroom, outputProfiles, sections, ...rest } = isObject(assignmentV5) ? assignmentV5 : {};
  if (isObject(classroom)) {
    const { [CLASSROOM_LINKS]: links, ...posts } = classroom;
    (Array.isArray(links) ? links : []).filter(isObject).forEach((link) => {
      const url = String(link.url || '').trim();
      if (url) found.push({ url, title: String(link.title || '').trim(), place: globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom() ? 'Links of the lesson' : 'Posted to Google Classroom', removable: true });
      walk(link.title, globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom() ? 'Links of the lesson' : 'Posted to Google Classroom', true);
    });
    walk(posts, globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom() ? 'The words that go with the lesson' : 'The words of the Google Classroom post', true);
  }
  if (isObject(outputProfiles)) {
    const { lessonNotesPdf, ...others } = outputProfiles;
    walk(lessonNotesPdf, 'The student notes', true);
    walk(others, 'The printed pages', false);
  }
  let number = 0;
  (Array.isArray(sections) ? sections : []).forEach((section) => {
    const { questions, ...about } = isObject(section) ? section : {};
    walk(about, `The ${String(about.title || about.role || 'section')} section`, false);
    (Array.isArray(questions) ? questions : []).forEach((question) => { number += 1; walk(question, `Question ${number}`, false); });
  });
  walk(rest, 'The assignment details', false);
  walk(honorsQuestion, ADDED_HONORS_QUESTION, false);
  return found;
};

export const collectLessonLinks = (assignmentV5, honorsQuestion = null) => {
  const byUrl = new Map();
  placesOf(assignmentV5, honorsQuestion).forEach(({ url, title, place, removable }) => {
    const entry = byUrl.get(url) || { url, title: '', places: [], removable: true };
    entry.title = entry.title || title;
    if (!entry.places.includes(place)) entry.places.push(place);
    entry.removable = entry.removable && removable;
    byUrl.set(url, entry);
  });
  return [...byUrl.values()];
};

export const linksToReview = (assignmentV5, { known = [], kept = [], honorsQuestion = null } = {}) => {
  const answered = new Set([...known, ...kept]);
  return collectLessonLinks(assignmentV5, honorsQuestion).filter(({ url }) => !answered.has(url));
};

/** One blocker for the list, or none. */
export const lessonLinksBlocker = (links = []) => (links.length
  ? `This lesson has ${links.length === 1 ? 'a web link' : `${links.length} web links`} you did not type here. Keep or remove ${links.length === 1 ? 'it' : 'each one'} in the Check step.`
  : '');

/** The same posts or notes without `url`: its entry in the Classroom list goes, and in a text the address goes. */
export const removeLessonLink = (value, url) => {
  if (typeof value === 'string') {
    if (!addressesIn(value).includes(url)) return value;
    return value.replace(ADDRESS, (match) => (trimAddress(match) === url ? match.slice(url.length) : match)).replace(/[ \t]{2,}/g, ' ').trim();
  }
  if (Array.isArray(value)) return value.map((entry) => removeLessonLink(entry, url));
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, key === CLASSROOM_LINKS && Array.isArray(entry)
    ? entry.filter((link) => String(link?.url || '').trim() !== url).map((link) => removeLessonLink(link, url))
    : removeLessonLink(entry, url)]));
};

/*
 * WHICH GUIDES A TEACHER IS SHOWN.
 *
 * A guide the owner has not checked (guideChecks.js) is shown only in
 * 'preview', and says so. A guide for a screen this district does not have (its
 * gradebook sync, for one) is never shown.
 */
import { TEACHER_PLACES, hasScreen } from '../nextView/teacherPlaces.js';
import { GUIDE_CHECKS } from './guideChecks.js';
import { GUIDES } from './guides.js';
import { lacksAiBuild, lacksClassroom } from '../../rewards/practicePassWords.js';

const splitKey = (key) => { const [tabId, view = null] = key.split(':'); return { tabId, view }; };

export const shownGuides = (mode, { places = TEACHER_PLACES, checks = GUIDE_CHECKS } = {}) => GUIDES.filter((entry) => {
  // The guide to the AI lesson build, where the district has none.
  if (globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksAiBuild() && entry.id === 'build-lesson') return false;
  const { tabId, view } = splitKey(entry.for[0]);
  // "Sync" and, in a district without it, "Files (CSV)" share one address: the place says which it is.
  if (!hasScreen(tabId, view, places) || (tabId === 'gradeTransfer' && !hasScreen('gradeTransfer', 'differences', places))) return false;
  return mode === 'preview' || (mode === true && Boolean(checks[entry.id]));
}).map((entry) => (globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom()
  ? { ...entry, wrong: entry.wrong.filter((line) => !line.see.includes('Google Classroom')) } : entry));

/** Where "Take me there" goes. */
export const guideScreen = (entry) => splitKey(entry.for[0]);

/** The guides for the screen that is open, best first; none is an answer too. */
export const guidesForScreen = (guides, tabId, view = null) => {
  const key = view ? `${tabId}:${view}` : tabId;
  return guides.filter((entry) => entry.for.includes(key) || entry.for.includes(tabId))
    .sort((left, right) => left.for.indexOf(tabId) - right.for.indexOf(tabId));
};

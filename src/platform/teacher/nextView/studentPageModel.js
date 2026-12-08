/*
 * THE STUDENT PAGE (docs/plans/2026-12-07-teacher-view-redesign.md, section
 * 3.6; audit finding 6: one student's facts were on eight screens, and their
 * TEAMS card was three clicks and a sidebar scroll away).
 *
 * In the new view every student name opens one page: today's student profile
 * (assignments and grades, points and passes, supports, history), drawn wide,
 * with what it lacked on top: what is open about this student, their TEAMS
 * average, their family contacts and conduct records, and two buttons
 * (Contact family, + Points). This module is what those additions say.
 *
 * Pure: no React, no Firebase.
 */
import { openIntegrityReviewList } from '../openIntegrityReviewList.js';
import { SUPPORT_EVENT_KIND } from '../supportEventKinds.js';
import { supportEventIsActive } from '../studentSupportSignals.js';
import { DISTRICT_WORDS } from './districtWords.js';

const list = (value) => (Array.isArray(value) ? value : []);
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/** What is open about this student, from their own support history: `[{ id, label, tone }]`. */
export const studentFlags = ({ studentId, supportEvents = [], hasSupportPlan = false } = {}) => {
  const mine = list(supportEvents).filter((event) => event?.studentId === studentId);
  const reviews = openIntegrityReviewList(mine).length;
  const resolved = new Set(mine.map((event) => event?.resolvesEventId).filter(Boolean));
  const followUps = mine.filter((event) => event?.kind === SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP && supportEventIsActive(event) && !resolved.has(event.id)).length;
  return [
    reviews ? { id: 'integrity', label: plural(reviews, 'integrity review open', 'integrity reviews open'), tone: 'danger' } : null,
    followUps ? { id: 'family', label: plural(followUps, 'family follow-up owed', 'family follow-ups owed'), tone: 'warning' } : null,
    hasSupportPlan ? { id: 'plan', label: 'Support plan', tone: 'primary' } : null,
  ].filter(Boolean);
};

/**
 * The gradebook line for the page's head, from the student's own gradebook
 * card (normalizeMyTeamsGrades' first class). `status`: 'loading' | 'ready' |
 * 'none' (not linked, or nothing read yet) | 'failed'.
 */
export const gradebookLine = ({ status = 'loading', grades = null, words = DISTRICT_WORDS } = {}) => {
  if (status === 'loading') return { text: `Checking ${words.gradebookName}…`, tone: 'neutral' };
  if (status === 'failed') return { text: `${words.gradebookName} average could not be read`, tone: 'warning' };
  // A missing average is missing, never zero (Number(null) is 0).
  const average = grades?.average === null || grades?.average === undefined || grades?.average === '' ? NaN : Number(grades.average);
  if (status !== 'ready' || !Number.isFinite(average)) return { text: `No ${words.gradebookName} average yet`, tone: 'neutral' };
  const rounded = Math.round(average);
  return {
    text: `${words.gradebookName} ${rounded}${grades.markingPeriod ? ` · ${grades.markingPeriod}` : ''}`,
    tone: rounded < words.passingGrade ? 'danger' : 'success',
    average: rounded,
    asOf: grades.asOf || null,
  };
};

/** The school days the family and conduct section asks for: the last `days`, as date keys. */
export const conductWindow = (nowMs = Date.now(), days = 120) => {
  const key = (ms) => {
    const date = new Date(ms);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  return { fromDateKey: key(nowMs - days * 24 * 60 * 60 * 1000), toDateKey: key(nowMs) };
};

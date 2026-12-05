import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { normalizeMyTeamsGrades, normalizeMyTeamsItem, nothingToShowReason, replaceMyTeamsItem } from './myTeamsGrades.js';

/*
 * THE STUDENT'S OWN TEAMS GRADES, FOR ANY SCREEN THAT SHOWS THEM.
 *
 * One boundary between the screens and the server: a screen calls this hook
 * and draws what it returns. The answer is asked for once per student per
 * page and shared by every caller (Grades, the assignment list, an open
 * assignment), so opening a second screen does not ask again. TEAMS itself is
 * read about once a day; `reload` asks again when a student wants the latest.
 *
 *   status   'idle'     no signed-in student, or not asked yet
 *            'loading'  asked, not answered
 *            'ready'    `grades` holds at least one class
 *            'none'     the server had no class to show. `reason` is its own
 *                       sentence for why (the class is not connected to
 *                       TEAMS yet, …), or null: then draw nothing
 *            'error'    the call failed: the screens show what they always
 *                       have, and Grades offers to try again
 *
 * The service is loaded on demand (services/myTeamsGradesService.js), so the
 * first load carries only this hook. A test or a story passes its own
 * `service`: a function that resolves to { loadMyTeamsGrades,
 * loadMyTeamsWhatIf }. It must be the same function from render to render.
 *
 * A shared Chromebook: the answer is kept by student, and the next student is
 * never shown the last one's grades.
 */

const defaultService = () => import('../../services/myTeamsGradesService.js');

const clean = (value) => String(value ?? '').trim();
const IDLE = Object.freeze({ status: 'idle', grades: null, reason: null });

// The one answer in memory: whose it is, the request, and what came back.
let held = { owner: '', request: null, state: IDLE };
const listeners = new Set();
const announce = () => listeners.forEach((listener) => listener());

/** What is known for this student now. Another student's answer is never it. */
export const myTeamsGradesState = (studentId) => {
  const owner = clean(studentId);
  return owner && held.owner === owner ? held.state : IDLE;
};

export const subscribeMyTeamsGrades = (listener) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

/**
 * Ask the server for this student's grades. One request per student: a second
 * caller shares it, unless `again` asks for a fresh answer.
 */
export const requestMyTeamsGrades = (studentId, { service = defaultService, again = false } = {}) => {
  const owner = clean(studentId);
  if (!owner) return Promise.resolve();
  if (held.owner === owner && held.request && !again) return held.request;
  // What was on screen stays there while a fresh answer is on its way.
  const kept = held.owner === owner && held.state.status === 'ready' ? held.state : { status: 'loading', grades: null, reason: null };
  const settle = (state) => {
    if (held.request !== request) return; // superseded, or the student left
    held = { ...held, state };
    announce();
  };
  const request = Promise.resolve()
    .then(service)
    .then((module) => module.loadMyTeamsGrades())
    .then((payload) => {
      const grades = normalizeMyTeamsGrades(payload);
      settle(grades ? { status: 'ready', grades, reason: null } : { status: 'none', grades: null, reason: nothingToShowReason(payload) });
    })
    .catch((error) => {
      console.warn('Your TEAMS grades could not be loaded.', error?.code || error?.message || error);
      settle({ status: 'error', grades: null, reason: null });
    });
  held = { owner, request, state: kept };
  announce();
  return request;
};

/** The server's answer to "what if I earned these": the same shape, or null. */
export const requestMyTeamsWhatIf = ({ classId, scores, moves, sandbox }, { service = defaultService } = {}) => Promise.resolve()
  .then(service)
  // (A score for a piece of work, and the sandbox, go only when asked for.)
  .then((module) => module.loadMyTeamsWhatIf({ classId, scores, ...(moves ? { moves } : null), ...(sandbox === true ? { sandbox: true } : null) }))
  .then(normalizeMyTeamsGrades);

/*
 * "LOCK IT IN": ask for one grade to go first in the teacher's next TEAMS
 * sync. One request per item at a time: a second press while the first is on
 * its way is handed the same promise, so the server is asked once.
 *
 * Resolves, never rejects:
 *   { ok: true, item }        the server's newer copy of the item, already
 *                             put in place of the old one for every screen
 *   { ok: false, refused }    `refused` is the server's own sentence when it
 *                             said no (failed-precondition), shown as it
 *                             came; null for any other failure, whose text is
 *                             not a student's to read
 */
const sending = new Map();
const isRefusal = (error) => /(^|\/)failed-precondition$/.test(String(error?.code || ''));

export const requestMyTeamsSend = (studentId, { classId, key } = {}, { service = defaultService } = {}) => {
  const owner = clean(studentId);
  const target = { classId: clean(classId), key: clean(key) };
  if (!owner || !target.classId || !target.key) return Promise.resolve({ ok: false, item: null, refused: null });
  const id = `${owner}|${target.classId}|${target.key}`;
  if (sending.has(id)) return sending.get(id);
  const request = Promise.resolve()
    .then(service)
    .then((module) => module.requestMyTeamsSend(target))
    .then((answer) => {
      const item = normalizeMyTeamsItem(answer?.item);
      if (!item) return { ok: false, item: null, refused: null };
      // Still this student's grades on screen: the item is replaced in place.
      if (held.owner === owner && held.state.status === 'ready') {
        held = { ...held, state: { ...held.state, grades: replaceMyTeamsItem(held.state.grades, target.classId, item) } };
        announce();
      }
      return { ok: true, item, refused: null };
    })
    .catch((error) => {
      const refused = isRefusal(error) && typeof error.message === 'string' && error.message.trim() ? error.message : null;
      if (!refused) console.warn('That grade could not be asked for.', error?.code || error?.message || error);
      return { ok: false, item: null, refused };
    })
    .finally(() => { sending.delete(id); });
  sending.set(id, request);
  return request;
};

/** Forget the answer in memory (a sign-out; a test). */
export const resetMyTeamsGrades = () => {
  held = { owner: '', request: null, state: IDLE };
  sending.clear();
  announce();
};

export default function useMyTeamsGrades({ studentId = null, enabled = true, service = defaultService } = {}) {
  const owner = enabled ? clean(studentId) : '';
  const snapshot = useCallback(() => myTeamsGradesState(owner), [owner]);
  const state = useSyncExternalStore(subscribeMyTeamsGrades, snapshot, snapshot);

  useEffect(() => {
    if (owner) requestMyTeamsGrades(owner, { service });
  }, [owner, service]);

  const reload = useCallback(() => requestMyTeamsGrades(owner, { service, again: true }), [owner, service]);
  const whatIf = useCallback((request) => requestMyTeamsWhatIf(request, { service }), [service]);
  const requestSend = useCallback((request) => requestMyTeamsSend(owner, request, { service }), [owner, service]);
  return { status: state.status, grades: state.grades, reason: state.reason || null, reload, whatIf, requestSend };
}

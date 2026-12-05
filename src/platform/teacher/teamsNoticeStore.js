// Browser calls for failure notices through TEAMS (Parent Contact →
// Failure notices). Every one goes through a callable that checks the
// teacher (functions/parentNoticeFunctions.js); the job and settings
// collections are server-only (firestore.rules).
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase.js';

const call = async (name, data = {}) => (await httpsCallable(functions, name)(data)).data || {};

export const prepareTeamsNotices = ({ classId, kind = 'failure' }) => call('prepareTeamsNotices', { classId, kind });
export const saveTeamsNoticeDefault = ({ kind, subject, body }) => call('saveTeamsNoticeDefault', { kind, subject, body });
// `familyCount` is the number the teacher's confirm named; the server refuses when its own count differs.
export const queueTeamsNotices = ({ classId, kind, studentIds, subject, body, familyCount }) => (
  call('queueTeamsNotices', { classId, kind, studentIds, subject, body, familyCount })
);
export const listTeamsNotices = ({ classId = '' } = {}) => call('listTeamsNotices', classId ? { classId } : {});
// `acknowledged`: the teacher confirmed a Send again that could email a family twice.
export const resolveTeamsNotice = ({ jobId, action, acknowledged = false }) => call('resolveTeamsNotice', { jobId, action, acknowledged: acknowledged === true });
// The root administrator only (the callable checks): 'off' or 'on'.
export const setTeamsNoticeSwitch = ({ mode }) => call('setTeamsNoticeSwitch', { mode });
export const teamsNoticeOutbox = (payload) => call('teamsNoticeOutbox', payload);

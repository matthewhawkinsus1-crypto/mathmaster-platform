// "Message a family": the callables the screen uses
// (functions/gradingFunctions.js exports.familyOutreach; what each action
// reads and writes is in functions/lib/familyOutreach.js). Every one runs as
// the signed-in teacher and is refused unless they are the class's teacher
// of record. Loaded with the screen, never before.
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase.js';

const call = async (name, data = {}) => (await httpsCallable(functions, name)(data)).data || {};
const outreach = (action, data = {}) => call('familyOutreach', { action, ...data });

/** The teacher's settings, the district's choices, the SchoolStatus switch, the recent texts. */
export const open = () => outreach('open');
/** Where the texts the screen is waiting on stand now: those messages only, never the whole list. */
export const messageStates = ({ messageIds }) => outreach('messages', { messageIds });
export const saveSettings = (settings) => outreach('saveSettings', { settings });
/** One draft per student, with that student's own plan. Writes nothing. */
export const draft = ({ classId, studentIds, purpose, includePlan = null }) => outreach('draft', { classId, studentIds, purpose, ...(typeof includePlan === 'boolean' ? { includePlan } : {}) });
/** The teacher pressed Send: the texts join the SchoolStatus queue. */
export const sendTexts = ({ classId, messages }) => outreach('sendTexts', { classId, messages });
/** The teacher sent the email from their own mail and says so: Parent Contacts. */
export const logEmail = ({ classId, message }) => outreach('logEmail', { classId, message });
/** The teacher's decision on a queued text: cancel, requeue or markSent (the queue's own callable). */
export const resolveMessage = ({ messageId, action }) => call('resolveFamilyMessage', { messageId, action });
/** "Below passing": the class Outlook's own rows. It only reads. */
export const classOutlook = ({ classId }) => call('getClassTeamsOutlook', { classId });

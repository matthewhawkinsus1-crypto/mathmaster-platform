/*
 * Opening a guide from anywhere in the teacher view: Find does it today. The
 * help button (TeacherHelp.jsx) listens. An event, so that whoever asks needs
 * none of the help's own code.
 */
export const OPEN_GUIDE = 'mathmaster:open-guide';
export const openGuide = (guideId) => window.dispatchEvent(new CustomEvent(OPEN_GUIDE, { detail: { guideId } }));

/*
 * WHAT THE NEW HOME ADDS AFTER IT IS ON THE SCREEN (the student view build,
 * the first load). One file, fetched once Home is drawn
 * (useStudentNextHomeLater.js), so none of it is downloaded before Home:
 *
 *   TEAMS's own number, which waits for the server anyway
 *   the words of an open Late Pass, which wait for the student's uses
 *   the late answers that wait for the teacher, which wait for their receipts
 *   the class celebrations and the build's stamp, at the foot of the page
 */
export { default as BuildStamp } from '../BuildStamp.jsx';
export { default as ClassPointsCelebrations } from '../ClassPointsCelebrations.jsx';
export { default as StudentNextHomeWaiting } from './StudentNextHomeWaiting.jsx';
export { openLatePassWindows } from '../../../platform/rewards/latePassCandidates.js';
export { myTeamsGradesState, requestMyTeamsGrades, subscribeMyTeamsGrades } from '../../../platform/student/useMyTeamsGrades.js';

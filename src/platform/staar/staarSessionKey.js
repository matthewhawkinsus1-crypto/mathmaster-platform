/*
 * Where the STAAR screen keeps a student's marks, notes and settings for the
 * session: per assignment, student and section. Its own tiny module because
 * the student workspace names it (first load) and the rest of the STAAR rules
 * (staarTestModel.js) load with the screen.
 */
export const staarSessionKey = ({ assignmentId = '', studentId = '', section = '' } = {}) => `mm-staar:${assignmentId || ''}:${studentId || ''}:${section || ''}`;

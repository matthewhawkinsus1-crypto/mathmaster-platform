/*
 * WHOSE WORK A LIVE CHALLENGE KEEPS ON THIS DEVICE.
 *
 * A round keeps its unsent answers, its result and its unfinished work in this
 * browser, so that a refresh or a dropped connection loses nothing, and sends
 * what is unsent by itself when the round opens. The keys named only the room
 * and the round. On a shared Chromebook the next student in the same game had
 * the same key: the first student's locked answer was sent, and scored, as the
 * second's.
 *
 * So the room's part of every such key also names the student. Pure: no
 * storage, no React.
 */

// No '-' or '~' is left in a student's mark, so it ends where the key goes on
// and one student's mark is never the start of another's.
const markOf = (studentId) => encodeURIComponent(String(studentId ?? '').trim())
  .replace(/[-~.!'()*]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`);

/** The room's part of a storage key, for this student. With no student (a teacher's rehearsal), the room's own. */
export const deviceRoomKey = (roomId, studentId) => {
  const mark = markOf(studentId);
  return mark ? `${roomId}~${mark}` : String(roomId ?? '');
};

/** Whether a kept key names a student who is not this one. A key that names nobody is nobody's. */
export const isAnotherStudentsKey = (key, studentId) => {
  const text = String(key ?? '');
  return text.includes('~') && !text.includes(`~${markOf(studentId)}-`);
};

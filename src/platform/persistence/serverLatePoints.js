/*
 * THE SERVER'S LATE POINTS ON THE OPEN PAGE (functions/shared/latePoints.mjs).
 *
 * The page marks an answer itself and the server marks it again; only the
 * server works out late points. Its record then has as many tries as the
 * page's, so adoptCanonicalAdvances leaves the page's as it is, and a student
 * would read full credit until a reload. This takes `latePoints`, and nothing
 * else, from a server record of the same try; and takes it off when the server
 * has, once a student was given time. Returns the same object when nothing moved.
 */
import { normalizeQuestionRecord } from '../../attemptPolicy.js';

const sameTry = (mine, server) => {
  const [a, b] = [normalizeQuestionRecord(mine), normalizeQuestionRecord(server)];
  return a.totalAttempts > 0 && a.totalAttempts === b.totalAttempts && a.variantIndex === b.variantIndex;
};

export const withServerLatePoints = (grades, serverGrades) => {
  let next = grades;
  Object.entries(grades || {}).forEach(([assignmentId, tracker]) => {
    Object.entries(tracker || {}).forEach(([index, mine]) => {
      const server = serverGrades?.[assignmentId]?.[index];
      if (!server || (!mine?.latePoints && !server.latePoints)) return;
      if (JSON.stringify(mine.latePoints) === JSON.stringify(server.latePoints) || !sameTry(mine, server)) return;
      const { latePoints: _mine, ...record } = mine;
      if (next === grades) next = { ...grades };
      if (next[assignmentId] === tracker) next[assignmentId] = { ...tracker };
      next[assignmentId][index] = server.latePoints ? { ...record, latePoints: server.latePoints } : record;
    });
  });
  return next;
};

// DOES A QUESTION OF THIS LESSON NAME THIS LAB?
//
// A modeling lab is graded from private criteria kept apart from the lesson
// (modelingLabDefinitions). The criteria say which lesson they belong to, but
// the lesson must say so too: a question of the lesson carries the lab's id.
// The publish writes both in one commit. Criteria written some other way,
// naming a lesson none of whose questions names them, are not that lesson's.
//
// A lesson keeps its questions in its sections (today's format) or in one
// flat list (the older one); both are read. Pure: no clock, no storage.

const text = (value) => (typeof value === 'string' ? value.trim() : '');
const list = (value) => (Array.isArray(value) ? value : []);

/** The lab a question names, or '' when it names none. */
export const labIdOf = (question) => text(question?.labDefinition?.labId) || text(question?.labId);

export const lessonQuestions = (lesson) => [
  ...list(lesson?.sections).flatMap((section) => list(section?.questions)),
  ...list(lesson?.questions),
];

export const lessonNamesLab = (lesson, labId) => {
  const wanted = text(labId);
  if (!wanted) return false;
  return lessonQuestions(lesson).some((question) => labIdOf(question) === wanted);
};

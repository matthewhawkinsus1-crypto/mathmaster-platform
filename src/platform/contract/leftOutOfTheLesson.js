/*
 * WHAT AN IMPORTED QUESTION LOST THAT A STUDENT NEEDED.
 *
 * MathMaster has no pictures from a lesson file: no screen draws an `image`,
 * and the compiler dropped it without a word, so students were asked to "use
 * the picture" with none there. A story told in a field its question type does
 * not keep went the same way. The lesson still imports; the author is told.
 */
const PICTURE_FIELDS = new Set(['image', 'imageUrl', 'imageURL', 'img', 'picture', 'pictureUrl', 'photo']);
const STORY_FIELDS = ['scenario', 'story', 'stimulus', 'passage'];

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const words = (value) => (typeof value === 'string' ? value.trim() : '');

const pictureFieldsIn = (value, found = new Set()) => {
  if (Array.isArray(value)) value.forEach((entry) => pictureFieldsIn(entry, found));
  else if (isRecord(value)) {
    Object.entries(value).forEach(([key, entry]) => {
      if (PICTURE_FIELDS.has(key) && (words(entry) || words(entry?.src) || words(entry?.url))) found.add(key);
      else pictureFieldsIn(entry, found);
    });
  }
  return found;
};

const LEFT_OUT = 'was left out of the lesson';

/** Whether a warning is one of these: something a student needed is gone. */
export const saysLeftOut = (warning) => String(warning || '').includes(LEFT_OUT);

export const leftOutOfTheLesson = (sourceSections, compiledSections) => {
  const said = [];
  let number = 0;
  (Array.isArray(sourceSections) ? sourceSections : []).forEach((section, sectionIndex) => {
    (Array.isArray(section?.questions) ? section.questions : []).forEach((source, index) => {
      number += 1;
      const compiled = compiledSections?.[sectionIndex]?.questions?.[index];
      if (!isRecord(source) || !compiled) return;
      const pictures = [...pictureFieldsIn(source)];
      if (pictures.length) {
        said.push(`Question ${number}: the picture in "${pictures[0]}" ${LEFT_OUT}. MathMaster cannot show pictures from a lesson file. Describe it in the prompt, or give the numbers as a graph or a table.`);
      }
      const kept = JSON.stringify(compiled);
      STORY_FIELDS.filter((field) => words(source[field]) && !kept.includes(JSON.stringify(words(source[field])).slice(1, -1)))
        .forEach((field) => said.push(`Question ${number}: the text in "${field}" ${LEFT_OUT}, so students will not see it. Put it in the prompt.`));
    });
  });
  return said;
};

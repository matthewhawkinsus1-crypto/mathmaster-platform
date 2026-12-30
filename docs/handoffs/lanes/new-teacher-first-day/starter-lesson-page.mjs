// Writes STARTER-LESSON.md, beside this file, from the lesson file of a checkout: node starter-lesson-page.mjs <checkout>
import { writeFileSync } from 'node:fs';
import path from 'node:path';

const at = (file) => import(path.join(path.resolve(process.argv[2]), file));
const { STARTER_LESSON, starterLessonSummary, starterLessonText } = await at('src/platform/teacher/firstDay/starterLesson.js');
const { compileTeacherImport } = await at('scripts/check-teacher-import.mjs');
const { resolveQuestionFamilyDefinition } = await at('functions/shared/questionFamilyInstance.mjs');
const { buildFamilyQuestion, createFamilyInstanceSequence } = await at('functions/shared/questionFamilyEngine.mjs');
const { backUpStepFor, backUpStepWritten } = await at('src/platform/supports/feedback/backUpStep.js');
const standardDescription = { '7.10A': 'grade 7, writing a two-step equation', '7.11A': 'grade 7, solving two-step equations', '7.11B': 'grade 7, checking a value', 'A.5A': 'Algebra I, solving linear equations' };

const compiled = new Map(compileTeacherImport(starterLessonText()).questions.map((question) => [question.questionId, question]));
const versionFor = (id, student) => {
  const question = compiled.get(id);
  const { family, constraintValues, tool } = resolveQuestionFamilyDefinition(question, { slotKey: `t|${id}` });
  const instance = createFamilyInstanceSequence(family, constraintValues, `student-${student}`).instanceAt(0);
  const built = buildFamilyQuestion({ family, instance, constraintValues, authored: question, tool });
  return { built, prompt: built.prompt, answer: built.generatedAnswer ?? instance.values?.x ?? instance.params?.x };
};
const maths = (text) => String(text).replace(/\\left|\\right|\$/g, '');
const words = (text) => String(text).replace(/\$/g, '\\$').replace(/\n/g, '  \n');
const standards = ({ alignments }) => alignments.map(({ code, role }) => (role === 'primary' ? `**${code}** (${standardDescription[code]}; first)` : `${code} (${standardDescription[code]})`)).join('; ');

const { title, questions, minutes } = starterLessonSummary();
const out = [
  '# The starter lesson, in full, for the owner to read (FD3)', '',
  `**${title}.** Algebra I. ${questions} questions, about ${minutes} minutes. Every sentence is ours. This page is written from the lesson file itself (\`starter-lesson-page.mjs\`), so it says what a student reads. Each question lists every standard it names, the first in bold: a student's skills are credited to that one.`, '',
  'It is the lesson with patch 10 of `slice-patches/track-first-day/`: the standards of FD3a, and a negative number in every version of question 8.', '',
  'Seven questions have numbers that change. In Practice and the exit ticket each student gets their own; in Classwork the whole class gets the same ones. Three examples of each are shown.', '',
  '"If stuck" is one quick question, "Let’s back up". After two misses it is put to a student with inclusion supports, not to everyone. Hints open one at a time, one more after each try.',
];
let number = 0;
const shown = new Set();
for (const section of STARTER_LESSON.sections) {
  out.push('', `## ${section.title}`, '', `${section.recommendedMinutes} minutes. ${section.attemptsAllowed === 1 ? 'One try, no hints, results after the student hands it in' : `${section.attemptsAllowed} tries, hints allowed, answers checked at once`}.`);
  for (const question of section.questions) {
    let firstVersion = null;
    number += 1;
    out.push('', `### Question ${number}`, '', `Standards: ${standards(question)}.`, '');
    if (question.questionFamily) {
      // Three no other question on this page has shown.
      const versions = [];
      for (let student = 1; versions.length < 3; student += 1) {
        const version = versionFor(question.questionId, student);
        const equation = maths(version.prompt).match(/Solve (.+?= -?\d+)/)[1];
        if (!shown.has(equation)) versions.push({ ...version, equation });
        shown.add(equation);
      }
      if (versions.some(({ answer }) => !Number.isInteger(Number(answer)))) throw new Error(`${question.questionId}: no answer to show`);
      [firstVersion] = versions;
      out.push(maths(versions[0].prompt), '', '**Three examples of the numbers:**', '', ...versions.map(({ equation, answer }) => `- ${equation} **Answer:** x = ${answer}`));
    } else {
      out.push(words(question.prompt), '', ...question.responses.map(({ label, options, answer }) => words(`- ${label}${options ? ` *Choices: ${options.join('; ')}.*` : ''} **Answer:** ${answer}`)));
    }
    if (question.hints) out.push('', words(`Hints: ${question.hints.map((hint, index) => `(${index + 1}) ${hint}`).join(' ')}`));
    if (question.scaffold) out.push('', words(`If stuck: ${question.scaffold.prompt} *${question.scaffold.options.join('; ')}.* **Answer:** ${question.scaffold.correct}`));
    if (question.questionFamily && question.hints && !question.scaffold) {
      const step = backUpStepFor(firstVersion.built);
      if (backUpStepWritten(step)) out.push('', `If stuck (made by MathMaster from the numbers, not written in the lesson; here for the first example): ${maths(step.prompt)} *${maths(step.options.join('; '))}.* **Answer:** ${maths(step.correct)}`);
    }
    if (question.guidedNotes) out.push('', words(`Notes: ${question.guidedNotes.steps.map((step) => `**${step.title}.** ${step.instruction}`).join(' ')}`));
    out.push('', words(`The worked answer, afterwards: ${question.solutionReview.reasoning.join(' ')} Usual mistake: ${question.solutionReview.commonError}`));
  }
}
writeFileSync(path.join(import.meta.dirname, 'STARTER-LESSON.md'), `${out.join('\n')}\n`);

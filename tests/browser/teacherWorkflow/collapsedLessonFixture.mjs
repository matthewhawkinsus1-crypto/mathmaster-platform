// A LESSON WITH ONE COMPOSED GRAPH QUESTION, AND THE SAME LESSON AS IT WAS ONCE SAVED COLLAPSED.
//
// The stock lessons of the invented school cannot be rebuilt by the repair (they carry no course record), so
// the repair's journey brings this pair. The lesson is the one tests/platform/libraryAssignmentReuse.test.mjs
// builds, compiled by the real compiler; the collapsed copy is made the way that test makes it.
import { compileAuthoringIntentV5 } from '../../../src/platform/contract/authoringIntentV5.js';
import { getStoredAssignmentQuestions } from '../../../src/platform/contract/storedAssignmentV5.js';

const buildCanonicalLibraryLesson = () => {
  const canonical = compileAuthoringIntentV5({
    schemaVersion: 5,
    assignment: {
      title: 'Module 1 Topic 1 Review — Quantities and Relationships',
      courseId: 'algebra1',
      folder: 'Algebra I/Module 1/Quantities and Relationships',
      instructionalPurpose: 'lesson',
      gradingPurpose: 'classwork',
    },
    outputProfiles: {
      digital: { enabled: true },
      lessonNotesPdf: {
        enabled: true,
        targetPages: 2,
        sections: [{
          heading: 'Constant-rate relationships',
          bullets: ['Independent quantities are inputs.', 'Dependent quantities respond to the input.'],
          equations: ['V=12t'],
        }],
      },
    },
    classroomIntegration: {
      enabled: true,
      topic: { name: 'Module 1 • Quantities and Relationships' },
      assignmentPost: {
        title: 'Topic 1 Review',
        instructions: 'Open MathMaster and complete the Warm-Up, Classwork, and Practice.',
      },
      resourcesPost: { postingMode: 'separateMaterial' },
    },
    sections: [{
      id: 'section-2',
      role: 'classwork',
      title: 'Classwork',
      questions: [{
        questionId: '0cc8d298-a87d-49d2-82ac-fc71d4aaec09',
        standard: 'A.3C',
        prompt: 'Natalia is filling a bathtub with water at a constant rate of 12 gallons per minute. Let t represent time in minutes and V represent the amount of water added in gallons. Identify the quantities, label the axes with units, write an equation for V in terms of t, determine the corresponding V-values for t = 0, 1, 2, 3, 4, graph the relationship, state the domain and range for the first 4 minutes, and classify the relationship as discrete or continuous.',
        studentActions: [
          'identifyQuantities',
          'configureAxes',
          'writeEquation',
          'completeTable',
          'constructGraph',
          'stateDomain',
          'stateRange',
          'classifyContinuity',
        ],
        quantities: [
          { id: 'time', label: 'Time', unit: 'minutes' },
          { id: 'waterAdded', label: 'Amount of water added', unit: 'gallons' },
        ],
        correctIndependentId: 'time',
        correctDependentId: 'waterAdded',
        function: {
          family: 'linear',
          m: 12,
          b: 0,
          domain: { min: 0, max: 4, minClosed: true, maxClosed: true },
        },
        axisRequirements: {
          requireScale: true,
          x: { label: 'Time', unit: 'minutes', countBy: 1 },
          y: { label: 'Amount of water added', unit: 'gallons', countBy: 12 },
        },
        table: {
          columns: [{ key: 't', label: 't (minutes)' }, { key: 'V', label: 'V(t) (gallons)' }],
          rows: [{ t: 0 }, { t: 1 }, { t: 2 }, { t: 3 }, { t: 4 }],
        },
        continuity: 'continuous',
        answerModel: {
          equation: 'V = 12t',
          domain: '0 ≤ t ≤ 4',
          range: '0 ≤ V ≤ 48',
        },
      }],
    }],
  }).package;

  return {
    id: 'library-source',
    ...canonical,
    title: canonical.assignment.title,
    courseId: canonical.assignment.courseId,
    folder: canonical.assignment.folder,
    assignedClassIds: [],
    assignedClassPeriods: [],
  };
};

/** The intact Library original, and the class copy whose graph question was saved collapsed, with a second question beside it. */
export const collapsedLessonPair = () => {
  const original = buildCanonicalLibraryLesson();
  const { id: _id, ...stored } = original;
  const sourceQuestion = getStoredAssignmentQuestions(original)[0];
  const collapsed = { ...sourceQuestion, type: 'functionGraph', functionSpec: { type: 'linear', m: 1, b: 0 }, studentChoosesX: true };
  delete collapsed.workflow;
  delete collapsed.grading;
  return {
    questionId: sourceQuestion.questionId,
    workflowLength: sourceQuestion.workflow.length,
    original: stored,
    collapsed: { ...stored, sections: [{ ...stored.sections[0], questions: [collapsed] }] },
  };
};

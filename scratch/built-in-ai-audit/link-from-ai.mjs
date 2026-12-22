// AUDIT PROBE (docs/handoffs/lanes/built-in-ai-audit.md, section 5). Reads the product, changes nothing, calls no AI.
// A web link in an AI's answer: does the import keep it, and does Pre-Flight say so?
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';

const lesson = {
  schemaVersion: 5,
  assignment: { title: 'Probe', courseId: 'algebra1', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  classroomIntegration: { enabled: true, additionalLinks: [{ title: 'Extra help', url: 'https://example.com/not-the-teachers-link' }] },
  sections: [{ role: 'classwork', title: 'Classwork', questions: [{ prompt: 'Solve 2x + 3 = 11.', standard: 'A.5A', dok: 2, difficultyBand: 2, studentActions: ['solveStepByStep'], equation: '2x + 3 = 11' }] }],
};
const parsed = parseAssignmentBlueprintText(JSON.stringify(lesson));
const model = buildAssignmentV5PreflightModel(parsed.assignmentV5, { isNewAssignment: true });
console.log('kept:', JSON.stringify(parsed.assignmentV5.classroomIntegration?.additionalLinks || parsed.assignmentV5.classroomPackage?.additionalLinks));
console.log('errors', model.errors.length, 'warnings', JSON.stringify(model.warnings));
console.log('named anywhere in the Pre-Flight model outside the assignment:', JSON.stringify({ ...model, assignmentV5: null }).includes('example.com'));

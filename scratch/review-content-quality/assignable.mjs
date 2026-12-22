// Read only. Does each lesson file pass the teacher-import chain (parse, preflight, validate) today?
import { readFileSync } from 'node:fs';
import { lessonFiles } from '../../scripts/lib/gradingParityAudit/realItems.mjs';
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../src/assignmentBlueprint.js';
import { buildPreflightReviewedAssignmentV5 } from '../../src/components/teacher/preflightV5Review.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { flattenV5Sections } from '../../src/platform/contract/assignmentSchemaV5.js';
let ok = 0; for (const f of lessonFiles()) { try { const p = parseAssignmentBlueprintText(readFileSync(f, 'utf8')); const m = buildAssignmentV5PreflightModel(buildPreflightReviewedAssignmentV5(p.assignmentV5, {})); if (!m.isValid) throw new Error(m.errors.join('; ')); validateAssignmentQuestions(flattenV5Sections(m.assignmentV5), {}); ok += 1; } catch (e) { console.log(f.split('/').pop(), e.message.slice(0, 200)); } }
console.log('importable', ok, 'of', lessonFiles().length);

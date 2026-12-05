/*
 * WHAT AN AUTHOR IS TOLD ABOUT `presentation` (STAAR mode; the values are in
 * staarPresentation.js). Judged with the other authoring rules of a new
 * assignment (lessonSupportsV5.js validateLessonSupportsV5, run by the compile
 * and by Pre-Flight), not in validateAssignmentV5, which the student app loads:
 * these words cost a student's first load nothing.
 */
import { DEFAULT_PRESENTATION, STAAR_PRESENTATION, normalizePresentation } from './staarPresentation.js';

const present = (value) => value !== undefined && value !== null && String(value).trim() !== '';

/** Errors for the presentation fields of a V5 file. Absent is always fine. */
export const presentationErrors = (input = {}) => {
  const errors = [];
  const describe = (where, value) => `${where} presentation ${JSON.stringify(value)} is not a presentation MathMaster knows. Use "${STAAR_PRESENTATION}" for the STAAR test screen, "${DEFAULT_PRESENTATION}" for the ordinary one, or leave it out.`;
  if (!input || typeof input !== 'object') return errors;
  if (present(input.presentation) && !normalizePresentation(input.presentation)) errors.push(describe('The assignment\'s', input.presentation));
  if (input.assignment && typeof input.assignment === 'object' && present(input.assignment.presentation)) {
    errors.push('assignment.presentation belongs on the top level of the file (next to "sections") or on a section, not inside "assignment".');
  }
  (Array.isArray(input.sections) ? input.sections : []).forEach((section, index) => {
    if (section && typeof section === 'object' && present(section.presentation) && !normalizePresentation(section.presentation)) {
      errors.push(describe(`Section ${index + 1}`, section.presentation));
    }
  });
  return errors;
};

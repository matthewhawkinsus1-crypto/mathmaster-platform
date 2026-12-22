/*
 * A MY MATH PATH, LIVE CHALLENGE OR CORRECTIONS RESPONSE WITH NOTHING IN IT.
 *
 * Their grader reads a blank as a wrong answer for seven of its tools and for
 * every typed field (two empty boxes of an ordered pair even read as (0, 0)),
 * so an empty response spent a try. The callables ask this first and refuse it
 * in a student's words. A secure Test does not: there a blank item is left
 * unanswered, and the student moves on.
 *
 * Pure. `raw` is the tool's work, already read out of its envelope.
 */
import { ANY_ENTRY, workIsBlank } from './serverGrading/blankWork.mjs';
import { TOOL_GRADING_DECLARATIONS } from './serverGrading/gradingManifest.mjs';
import { toolWorkIsBlank } from './serverGrading/toolGraderDefinition.mjs';

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** The raw work of a tool response, as gradePathToolResponse reads it. */
export const pathRawWork = (payload) => (isObject(payload?.raw) ? payload.raw : payload);

export const pathResponseIsBlank = ({ privateGrading, payload, raw = pathRawWork(payload) } = {}) => {
  const toolId = privateGrading?.pathToolId;
  if (toolId) {
    const declaration = TOOL_GRADING_DECLARATIONS[toolId];
    return declaration
      ? toolWorkIsBlank(declaration, privateGrading.definition || {}, raw)
      : workIsBlank({ rule: ANY_ENTRY, work: raw });
  }
  // Typed fields. A part's shown step (`<id>::step`) is work beside an
  // answer, not an answer (secureItems.payloadHasWork).
  const responses = isObject(payload?.responses) ? payload.responses : {};
  return workIsBlank({
    rule: ANY_ENTRY,
    work: Object.fromEntries(Object.entries(responses).filter(([id]) => !id.endsWith('::step'))),
  });
};

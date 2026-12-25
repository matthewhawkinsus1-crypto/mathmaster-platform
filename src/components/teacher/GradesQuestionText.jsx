import { promptMath } from '../../app/teacher/teacherPanels.js';
import { useOnDemandCode } from '../../app/teacher/onDemandCode.js';
import { sharedQuestionText } from '../../platform/teacher/sharedQuestionText.js';

// The question, under its number, on a student's page in Grades. Its mathematics needs MathText, which arrives on
// demand: until then, and for a question dealt in versions, nothing is drawn, never the text with its $ signs.
export default function GradesQuestionText({ question }) {
  const text = sharedQuestionText(question);
  const math = useOnDemandCode(promptMath, Boolean(text));
  if (!text || !math.module) return null;
  const MathText = math.module.default;
  return <div data-grades-question-text="" style={{ marginTop: 8, fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.45, overflowWrap: 'anywhere' }}><MathText>{text}</MathText></div>;
}

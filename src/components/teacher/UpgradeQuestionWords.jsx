import { generateQuestion } from '../../problemGenerator.js';
import MathText from '../common/MathText.jsx';

/**
 * A question's wording in the content upgrade dialog, as a student reads it.
 * One written with blanks ("Solve {{equation}}.") is filled by the generator
 * that fills it for the class, from the same draw before and after, and marked
 * an example. One it cannot fill shows ____ for each blank.
 */
export default function UpgradeQuestionWords({ text, questions, questionId }) {
  if (!/\{\{[^{}]*\}\}/.test(text)) return <MathText>{text}</MathText>;
  const question = questions.find((entry) => entry?.questionId === questionId);
  const built = question ? String(generateQuestion(question, `preview|preview|${questionId}`)?.prompt || '') : '';
  return built && !/\{\{/.test(built)
    ? <>For example: <MathText>{built}</MathText></>
    : <MathText>{text.replace(/\{\{[^{}]*\}\}/g, '____')}</MathText>;
}

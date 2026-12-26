import { promptWords } from '../../platform/teacher/promptWords.js';

// A question's prompt on one line: on a Live tile (`live`, what the student's device sent), and in the walkthrough's
// "Teacher is on" (`question`). What stands there when the prompt holds no words is here too, so Home's first load carries none of it.
export default function PromptLine({ live, question }) {
  return live
    ? promptWords(live.questionLabel, { limit: 80 }) || live.assignmentTitle || 'Working'
    : promptWords(question?.prompt || question?.question, { limit: 220 }) || 'Current classwork question';
}

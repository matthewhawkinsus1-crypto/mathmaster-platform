/*
 * WHAT THE QUESTION FRAME SHOWS, WORKED OUT: which layout, what the way out
 * says, and which press in the Tools sheet closes it. No DOM, no React.
 */
export const QUESTION_LAYOUT = Object.freeze({ COLUMNS: 'columns', STACK: 'stack', PHONE: 'phone' });

/*
 * Task, work and tools side by side need about 1200px at the browser's normal
 * text size (the rail takes 96 of them), and more when the student's text is
 * larger, so the query is in em. Narrower, or on a short screen, the question
 * keeps today's order: the task above, the tools under it.
 */
export const COLUMNS_QUERY = '(min-width: 75em) and (min-height: 31.25em)';
// The dock is the upright phone's: on its side a phone's tools are in the task panel.
export const PHONE_QUERY = '(max-width: 37.49em) and (orientation: portrait)';
/** Too short for the frame's own bars beside a question (studentQuestion.css hides them). */
export const SHORT_QUERY = '(max-height: 31.24em)';

export const questionLayout = ({ columns = false, phone = false } = {}) => {
  if (phone) return QUESTION_LAYOUT.PHONE;
  return columns ? QUESTION_LAYOUT.COLUMNS : QUESTION_LAYOUT.STACK;
};

/** The top bar's way out of a question, from today's own words for it ("Back to Assignments"). */
export const questionUp = (backLabel) => {
  const name = String(backLabel || '').trim();
  if (!name) return null;
  const label = name.replace(/^Back to (the )?/, '');
  return { kind: 'up', level: 'question', label, name };
};

/**
 * Whether the press that landed on `target` closes the Tools sheet. A tool
 * does: what it opens or changes is behind the sheet. "More" does not, because
 * its menu opens from the sheet; neither does a press between the tools, or on
 * a tool that is switched off.
 */
export const toolPressClosesSheet = (target) => {
  const button = target?.closest?.('button');
  if (!button || button.disabled) return false;
  return !button.hasAttribute('data-work-bar-more-toggle');
};

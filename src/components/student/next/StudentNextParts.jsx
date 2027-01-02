import HiddenGradeMask from '../HiddenGradeMask.jsx';
import './studentNextScreens.css';

/*
 * THE SMALL PARTS THE NEW VIEW'S SCREENS SHARE (the student view build, slice
 * 3): the chip and the one number. The tabs and the Late Pass confirm step, which
 * Home does not draw, are StudentNextListParts.jsx's.
 * Presentational: what each says is decided in
 * src/platform/student/nextView/studentNextWork.js.
 */

/** A status: a symbol for the eye and the words that say the same, never colour alone. */
export function NextChip({ chip }) {
  return (
    <span className={`svn-chip svn-chip--${chip.kind}`} data-next-chip={chip.kind}>
      <span aria-hidden="true">{chip.icon}</span>{chip.text}
    </span>
  );
}

/** The one number, or the words in its place. A held grade is words whether or not grades are hidden. */
export function NextGrade({ grade, hidden = false }) {
  if (grade.kind === 'held') return <span className="svn-held" data-next-grade="held">{grade.text}</span>;
  if (grade.kind === 'none') return <span className="svn-muted" data-next-grade="none"><span aria-hidden="true">—</span><span className="svn-sr">No grade yet</span></span>;
  return <span className="svn-grade" data-next-grade="number">{hidden ? <HiddenGradeMask /> : grade.text}</span>;
}

export const nextSupportClass = (presentation = {}) => [
  'svn-page',
  presentation?.largeText ? 'mathmaster-support-large-text' : '',
  presentation?.highContrast ? 'mathmaster-support-high-contrast' : '',
].filter(Boolean).join(' ');

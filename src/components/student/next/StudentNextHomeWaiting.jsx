import { WAITING_FOR_TEACHER, lateAnswerWords } from '../../../platform/student/lateAnswerWords.js';
import useMyLateAnswers from '../../../platform/student/useMyLateAnswers.js';

const NONE = Object.freeze([]);

/*
 * THE STUDENT'S LATE ANSWERS THAT WAIT FOR THEIR TEACHER, ON THE NEW HOME.
 *
 * The new Home lists work still to do, and this work is closed, so it has a
 * card of its own: one row an assignment, in the words today's Home, Grades
 * and the assignment's own page use, and each row opens that page. With
 * nothing waiting it draws nothing. One of Home's later parts
 * (studentNextHomeLater.js), so neither it nor its listener is in the first
 * load. Like today's Home, it listens only for a student with closed work.
 * `next` is Home's own; its `watchLateAnswers` is for tests.
 */
export default function StudentNextHomeWaiting({ next = null, phone = false, onOpenResult = null }) {
  const entries = next?.gradeCenter?.entries || NONE;
  const waiting = useMyLateAnswers(entries.some((entry) => entry.frozen) ? next.student?.id || null : null, next?.watchLateAnswers);
  const rows = entries.flatMap((entry) => {
    const words = lateAnswerWords(entry, waiting[entry.assignmentId]);
    return words ? [{ id: entry.assignmentId, title: entry.title, sentence: words.sentence }] : [];
  });
  if (!rows.length) return null;
  const heading = <h2 className="svn-h2" id="svn-waiting">{WAITING_FOR_TEACHER}</h2>;
  const list = (
    <ul className="svn-list">
      {rows.map((row) => (
        <li key={row.id}>
          <button type="button" className="svn-prow" data-late-answers={row.id} onClick={() => onOpenResult?.(row.id)}>
            <span className="svn-prow__main"><span className="svn-title">{row.title}</span><span className="svn-muted">{row.sentence}</span></span>
            <span className="svn-chev" aria-hidden="true">›</span>
          </button>
        </li>
      ))}
    </ul>
  );
  // As Home's own lists: a phone's heading stands over its card, a laptop's in it.
  return phone
    ? <section aria-labelledby="svn-waiting" data-next-waiting=""><div className="svn-headrow">{heading}</div><div className="svn-card svn-card--flush">{list}</div></section>
    : <section className="svn-card svn-card--flush" aria-labelledby="svn-waiting" data-next-waiting=""><div className="svn-headrow svn-headrow--card">{heading}</div>{list}</section>;
}

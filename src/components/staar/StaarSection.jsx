/*
 * THE STUDENT WORKSPACE'S SECTION, ON THE STAAR SCREEN (STAAR mode).
 *
 * The workspace (app/student/assignmentWorkspaceView.jsx) hands over what it
 * already knows about the section, raw; this turns it into the screen's props.
 * It lives here, in the screen's lazy chunk, so the work of it is not on any
 * student's first load: the workspace only decides WHETHER a section is shown
 * this way (staarPresentation.js) and passes its own values on.
 *
 * Submit Test finishes the section the way the ordinary screen's hand-off does:
 * on to the next section that still has work, else this assignment's results
 * (a teacher's preview goes back to the dashboard). Nothing is submitted by it:
 * each answer reached MathMaster when the student checked or submitted it.
 */
import StaarShell from './StaarShell.jsx';
import { STUDENT_SELF_NEUTRAL_LABEL, formatStudentName } from '../../platform/studentName.js';
import { staarSessionKey } from '../../platform/staar/staarSessionKey.js';
import { isAnsweredRecord } from '../../platform/staar/staarTestModel.js';
import { normalizeQuestionRecord } from '../../attemptPolicy.js';

/**
 * @param host  { assignment, assignmentId, section, sectionLabel, currentIndex, question,
 *               statusOf(entry), recordOf(entry), availableOf(entry), user, preview, goTo(index), leave(),
 *               openResults(), nextTarget, nextLabel, save(), notices, saveProblem, persistence }
 */
export default function StaarSection({ host, children }) {
  const {
    assignment, assignmentId, section, sectionLabel, currentIndex, question, statusOf, recordOf, availableOf, user, preview,
    goTo, leave, openResults, nextTarget, nextLabel, save, notices, saveProblem, persistence,
  } = host;
  const finish = () => {
    if (nextTarget) goTo(nextTarget.index);
    else if (preview) leave();
    else openResults();
  };
  return (
    <StaarShell
      title={assignment?.title || ''}
      sectionLabel={sectionLabel}
      studentName={preview ? 'Teacher Preview' : formatStudentName(user, { lastFirst: false, neutralLabel: STUDENT_SELF_NEUTRAL_LABEL })}
      entries={section.entries.map((entry) => ({
        index: entry.index,
        status: statusOf(entry).status,
        available: availableOf(entry),
        // Answered is what the record says: a question its section closed
        // on before it was started reads "closed", and it was not answered.
        ...(recordOf ? { answered: isAnsweredRecord(normalizeQuestionRecord(recordOf(entry))) } : {}),
      }))}
      currentIndex={currentIndex}
      persistenceStatus={preview ? 'idle' : persistence}
      onGoTo={goTo}
      onPause={leave}
      onFinish={finish}
      finishWhere={nextTarget ? `the ${nextLabel || 'next section'}` : preview ? 'the instructor dashboard' : 'your results'}
      questionType={question?.type || ''}
      storageKey={staarSessionKey({ assignmentId, studentId: preview ? 'teacher-preview' : user?.id, section: section.role })}
      onSave={preview ? null : save}
      notices={notices || []}
      saveProblem={!preview && saveProblem ? saveProblem.text : ''}
      preview={preview}
    >
      {children}
    </StaarShell>
  );
}

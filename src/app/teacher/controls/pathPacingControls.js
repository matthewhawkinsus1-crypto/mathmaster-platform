/*
 * A TEACHER'S MY MATH PATH CONTROLS: PACING, THE WEEKLY GOAL, SKILL OVERRIDES AND A PERSONAL RECOMMENDATION.
 *
 * Moved verbatim from App.jsx, which calls this where the code was and passes what it reads by name. It holds no state and runs no effects: App keeps the busy flags and hands their setters in. It reaches App through the teacher kit (teacherKit.js), so it loads for a teacher and never with a student's Home.
 */
import { db } from '../../../firebase';
import { rosterStudentLabel, rosterStudentNameForStorage } from '../../../platform/teacher/teacherRosterSummary.js';
import { saveClassPacing, saveSkillOverrides, saveWeeklyGoalSettings, setStudentPathIntervention } from '../../../platform/path/pathStore.js';
import { refusedAsUnread } from '../unreadSetting.js';
import { SUPPORT_EVENT_KIND, SUPPORT_EVENT_STAGE } from '../../../platform/teacher/supportEventKinds.js';
import { refusedInWords } from '../refusedInWords.js';

/*
 * The new value shows at once, and a REFUSED save puts back the last value READ
 * OR SAVED and says so: the pop-up goes away, and a value left on screen reads
 * as saved. With two changes on their way at once, that is not the value before
 * the last press, which may itself have been refused.
 */
const onTheirWay = new WeakMap();
const showUntilRefused = (setValue, next) => {
  const held = onTheirWay.get(setValue) || { count: 0, known: false, stored: undefined };
  onTheirWay.set(setValue, held);
  held.count += 1;
  setValue((current) => {
    if (!held.known) { held.stored = current; held.known = true; }
    return next;
  });
  const settled = () => { held.count -= 1; if (!held.count) onTheirWay.delete(setValue); };
  return {
    saved: () => { held.stored = next; held.known = true; settled(); },
    refused: () => {
      const { known, stored } = held;
      // Something newer is on screen: its own answer decides.
      if (known) setValue((current) => (current === next ? stored : current));
      settled();
    },
  };
};

export function createPathPacingControls(
  toastError, toastSuccess, user, requireTeacherKit, setPacingByClass, setSkillOverrides,
  setPathInterventionBusyStudentId, setPacingBusy, setWeeklyGoalsByClass, weeklyGoalsByClass, setWeeklyGoalBusy,
  teacherStudentIdentityIndex,
) {
  const handleSavePacing = async (next) => {
    if (refusedAsUnread('path', toastError)) return;
    const change = showUntilRefused(setPacingByClass, next);
    setPacingBusy(true);
    try {
      await saveClassPacing(next);
      change.saved();
    } catch (error) {
      change.refused();
      toastError('Pacing not saved', 'Pacing is what it was. Try again.');
      console.error(error);
    } finally {
      setPacingBusy(false);
    }
  };

  const handleSaveWeeklyGoal = async (classId, config) => {
    if (!classId || refusedAsUnread('path', toastError)) return;
    // Optimistic locally, then persisted. A teacher adjusting a control must
    // see it move immediately; a failed write puts the old
    // value back and says so, never silently.
    const next = { ...weeklyGoalsByClass, [classId]: config };
    const change = showUntilRefused(setWeeklyGoalsByClass, next);
    setWeeklyGoalBusy(true);
    try {
      await saveWeeklyGoalSettings(next);
      change.saved();
    } catch (error) {
      change.refused();
      toastError('Weekly goal not saved', 'The weekly goal is what it was. Try again.');
      console.error(error);
    } finally {
      setWeeklyGoalBusy(false);
    }
  };

  const handleSaveOverrides = async (next) => {
    if (refusedAsUnread('path', toastError)) return;
    const change = showUntilRefused(setSkillOverrides, next);
    setPacingBusy(true);
    try {
      await saveSkillOverrides(next);
      change.saved();
    } catch (error) {
      change.refused();
      toastError('Override not saved', 'The skill overrides are what they were. Try again.');
      console.error(error);
    } finally {
      setPacingBusy(false);
    }
  };

  const handlePersonalPathRecommendation = async ({
    studentId,
    studentName = null,
    teksCode = null,
    clear = false,
    classId = null,
    classPeriod = null,
    assignmentId = null,
    assignmentTitle = null,
  } = {}) => {
    const id = String(studentId || '').trim();
    if (!id) return null;
    // Named from the roster by id. The caller's name is only a historical hint:
    // a Live tile whose student has no name on file passes none, and the id is
    // never promoted to a name — the toast labels it as an id instead.
    const studentLabel = rosterStudentLabel({ studentId: id, index: teacherStudentIdentityIndex, historicalName: studentName });
    const storedStudentName = rosterStudentNameForStorage({ studentId: id, index: teacherStudentIdentityIndex, historicalName: studentName });
    setPathInterventionBusyStudentId(id);
    try {
      const result = await setStudentPathIntervention({
        studentId: id,
        teksCode,
        durationHours: 48,
        clear,
      });

      if (clear) {
        toastSuccess(
          'Personal Path recommendation cleared',
          `${studentLabel} is back to the normal adaptive Path priorities.`,
        );
        return result;
      }

      // The intervention and the support history are different records on
      // purpose. The student sees only "teacher recommended this skill"; the
      // private teacher history preserves when/where the action happened.
      if (user?.email) {
        requireTeacherKit().recordStudentSupportEvent({
          db,
          teacherEmail: user.email,
          event: {
            kind: SUPPORT_EVENT_KIND.TEACHER_INTERVENTION,
            stage: SUPPORT_EVENT_STAGE.ACTION_TAKEN,
            studentId: id,
            studentName: storedStudentName,
            classId,
            classPeriod,
            assignmentId,
            assignmentTitle,
            source: 'liveMonitor',
            summary: `Teacher recommended ${teksCode} as a temporary personal My Math Path priority for 48 hours.`,
            evidence: {
              teksCode,
              durationHours: 48,
              interventionType: 'personalPathRecommendation',
            },
          },
        }).catch((error) => {
          console.error('Path recommendation applied but support history did not save:', error);
        });
      }

      toastSuccess(
        'Path recommendation updated',
        `${teksCode} is now a personal priority for ${studentLabel} for 48 hours. Normal prerequisite and content safeguards still apply.`,
      );
      return result;
    } catch (error) {
      console.error(error);
      toastError(
        clear ? 'Could not clear Path recommendation' : 'Could not update Path recommendation',
        refusedInWords(error),
      );
      return null;
    } finally {
      setPathInterventionBusyStudentId(null);
    }
  };
  return [handleSavePacing, handleSaveWeeklyGoal, handleSaveOverrides, handlePersonalPathRecommendation];
}

import { useEffect } from 'react';
import { TODAY, teachingSetting, teachingSettingWords } from '../../../../functions/shared/teachingSettings.mjs';
import { RETEST_TODAY, classesStartingDifferently, fillRetest, fillReview, filledSettings, reviewDiffers, retestFilling, reviewFilling, startingValuesForLesson } from '../../../platform/assignments/startingValues.js';
import { className, startingValuesFor } from '../../../platform/teacher/teachingSettings/teachingSettingsClient.js';
import useStartingValues from './useStartingValues.js';
import '../teacherWorkspace.css';
import './startingValues.css';

/*
 * ASSIGNMENT REVIEW FILLS A NEW LESSON WITH ITS CLASS'S STARTING VALUES
 * (docs/plans/teacher-settings-design.md, step 1; behind TEACHING_SETTINGS).
 *
 * Only a new lesson, and only a box the teacher has not changed. One lesson has
 * one due date, so with several classes it takes the first one's values and
 * names the classes that start differently. What was filled last is kept on
 * the draft (`startingValues`, never saved with the lesson): on a phone this
 * part goes away with its step and comes back. A lesson with a Test is not
 * filled at all, and this says so where the teacher chose something else. Only
 * its retest is (step 3): who may take one, and the most it can earn.
 */
export default function ReviewStartingValues({ classes = [], draft, setDraft, assignment = null, setAssignment = null, roles = [], hasTest = false }) {
  const { status, settings, reload } = useStartingValues(classes);
  const classIds = draft.assignedClassIds || [];
  const first = classIds[0] || null;
  const usual = draft.startingValues?.usual === true;
  useEffect(() => {
    if (!settings) return;
    setDraft((current) => {
      const now = current.startingValues?.now ?? Date.now();
      const last = current.startingValues?.last ?? reviewFilling(TODAY, now);
      const next = reviewFilling(usual ? TODAY : startingValuesForLesson(startingValuesFor(settings, first), { hasTest }), now);
      const filled = fillReview(current, last, next);
      return { ...filled.record, startingValues: { ...current.startingValues, now, last: filled.last, usual } };
    });
  }, [settings, first, usual, hasTest, setDraft]);

  const lastRetest = draft.startingValues?.retest ?? RETEST_TODAY;
  useEffect(() => {
    if (!settings || !hasTest || !setAssignment) return;
    const filled = fillRetest(assignment, lastRetest, retestFilling(usual ? TODAY : startingValuesFor(settings, first)));
    if (filled.assignment !== assignment) setAssignment(filled.assignment);
    if (filled.last.below !== lastRetest.below || filled.last.most !== lastRetest.most) {
      setDraft((current) => ({ ...current, startingValues: { ...current.startingValues, retest: filled.last } }));
    }
  }, [settings, first, usual, hasTest, assignment, setAssignment, lastRetest, setDraft]);

  const nameOf = (classId) => className(classes.find((entry) => entry.classId === classId) || { name: 'another class' });
  const held = draft.startingValues;
  const valuesOf = (id) => startingValuesForLesson(startingValuesFor(settings, id), { hasTest });
  const values = settings ? valuesOf(first) : TODAY;
  const keepsUsual = Boolean(settings) && hasTest && (classIds.length ? classIds : [null]).some((id) => reviewDiffers(startingValuesFor(settings, id), TODAY, roles));
  const filled = held && !usual ? filledSettings(draft, held.last, reviewFilling(TODAY, held.now), roles) : [];
  const retestIs = (id) => (hasTest && settings ? Object.values(retestFilling(startingValuesFor(settings, id))).join() : '');
  const different = settings && !usual ? [...new Set([
    ...classesStartingDifferently(classIds, valuesOf, roles), ...classIds.slice(1).filter((id) => retestIs(id) !== retestIs(first)),
  ])].map(nameOf) : [];
  const policy = hasTest ? assignment?.assessmentPolicy : null;
  const retest = !settings || usual || !policy ? [] : [
    ['retestBelow', lastRetest.below, RETEST_TODAY.below, policy.passingScore],
    ['retestMost', lastRetest.most, RETEST_TODAY.most, policy.retest?.maxRecordedGrade],
  ].filter(([, filledWith, today, now]) => filledWith !== today && now === filledWith);
  const setUsual = (value) => setDraft((current) => ({ ...current, startingValues: { ...current.startingValues, usual: value } }));
  const whose = first ? nameOf(first) : 'all your classes';
  if (!settings && status === 'error') {
    return (
      <div className="nls-strip" data-starting-values="review" style={{ marginTop: 14 }}>
        <p role="alert" className="nls-bad" style={{ margin: 0 }}>How your lessons start could not load. This one has MathMaster’s usual dates and minutes. <button type="button" className="tw-btn" onClick={reload}>Try again</button></p>
      </div>
    );
  }
  if (settings && !usual && !filled.length && !retest.length && !different.length && !keepsUsual) return null;
  return (
    <div className="nls-strip" data-starting-values="review" role="status" style={{ marginTop: 14 }}>
      {!settings && <p style={{ margin: 0 }}>Loading how your lessons start…</p>}
      {settings && usual && <p style={{ margin: 0 }}>This lesson has MathMaster’s usual dates and minutes.</p>}
      {filled.length + retest.length > 0 && (
        <>
          <strong>Filled in from how you start lessons for {whose}</strong>
          <ul>{filled.map((id) => <li key={id}>{teachingSetting(id).name}: {teachingSettingWords(id, values[id])}</li>)}{retest.map(([id, value]) => <li key={id}>{teachingSetting(id).name}: {teachingSettingWords(id, value)}</li>)}</ul>
        </>
      )}
      {keepsUsual && <p style={{ margin: 0 }}>Tests keep their own dates, so this lesson has MathMaster’s usual dates and minutes, not yours. You can change any of them here.</p>}
      {different.length > 0 && (
        <p className="nls-text">{different.join(', ')} {different.length === 1 ? 'starts' : 'start'} differently. This lesson uses {whose}’s values for every class. Change any box you need to, or give {different.length === 1 ? 'that class' : 'those classes'} a lesson of {different.length === 1 ? 'its' : 'their'} own.</p>
      )}
      {settings && (usual || filled.length + retest.length > 0) && (
        <p style={{ margin: '8px 0 0' }}>
          <button type="button" className="tw-btn" onClick={() => setUsual(!usual)}>{usual ? 'Use my starting values' : 'Use MathMaster’s usual values'}</button>
        </p>
      )}
    </div>
  );
}

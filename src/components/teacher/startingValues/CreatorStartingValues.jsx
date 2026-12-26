import { useEffect, useRef, useState } from 'react';
import { TODAY } from '../../../../functions/shared/teachingSettings.mjs';
import { fillPlan, planFilling } from '../../../platform/assignments/startingValues.js';
import { className, currentClasses, startingValuesFor } from '../../../platform/teacher/teachingSettings/teachingSettingsClient.js';
import OpenStartingValues from './OpenStartingValues.jsx';
import useStartingValues from './useStartingValues.js';
import '../teacherWorkspace.css';
import './startingValues.css';

/*
 * CREATE AND ASSIGN STARTS WITH THE TEACHER'S OWN SECTIONS, QUESTIONS AND
 * VERSIONS (docs/plans/teacher-settings-design.md, S17, S18 and S22; behind
 * TEACHING_SETTINGS). A box the teacher has changed is left as it is.
 */
export default function CreatorStartingValues({ classes = [], activeClassId = null, assignments = [], setPlan }) {
  const { status, settings, reload } = useStartingValues(classes);
  const choices = settings ? currentClasses(classes).filter((entry) => settings.classes?.[entry.classId]) : [];
  const [picked, setPicked] = useState(null);
  const wanted = picked ?? activeClassId ?? '';
  const classId = choices.some((entry) => entry.classId === wanted) ? wanted : '';
  const last = useRef(planFilling(TODAY));
  useEffect(() => {
    if (!settings) return;
    const next = planFilling(startingValuesFor(settings, classId || null));
    const before = last.current;
    setPlan((plan) => {
      const filled = fillPlan(plan, before, next);
      last.current = filled.last;
      return filled.record;
    });
  }, [settings, classId, setPlan]);
  return (
    <div className="nls-strip" data-starting-values="creator">
      <div className="nls-strip__line">
        <label>
          Start this lesson the way you do for
          <select className="nls-input" value={classId} disabled={!settings} onChange={(event) => setPicked(event.target.value)}>
            <option value="">All my classes</option>
            {choices.map((entry) => <option key={entry.classId} value={entry.classId}>{className(entry)}</option>)}
          </select>
        </label>
        <OpenStartingValues classes={classes} classId={classId || null} assignments={assignments} onChanged={reload} />
      </div>
      {!settings && status === 'loading' && <p role="status" className="nls-text">Loading how your lessons start…</p>}
      {!settings && status === 'error' && (
        <p role="alert" className="nls-bad">Your choices could not load. The sections below have MathMaster’s usual values. <button type="button" className="tw-btn" onClick={reload}>Try again</button></p>
      )}
      {settings && <p className="nls-text">The sections and questions below start with these. Change any of them for this lesson.</p>}
    </div>
  );
}

import ClassSettingsList from './ClassSettingsList.jsx';
import OpenStartingValues from '../startingValues/OpenStartingValues.jsx';

/*
 * SETUP → CLASS SETTINGS, with "How new lessons start" first (behind
 * TEACHING_SETTINGS): the one setting with no screen of its own to open.
 */
export default function ClassSettingsWithStartingValues({ classes = [], assignments = [], classRecord = null, onOpenTab }) {
  return (
    <>
      <section aria-labelledby="tn-settings-starting-values" className="tn-needs" style={{ marginBottom: 16 }}>
        <h2 id="tn-settings-starting-values" className="tn-needs__title">New lessons</h2>
        <ul className="tn-needs__list">
          <li className="tn-needs__row">
            <span className="tn-needs__what">
              <strong>How new lessons start</strong>
              <span className="tw-muted"> · Due date, late work, sections, questions, and Warm-Up and exit ticket minutes</span>
            </span>
            <OpenStartingValues classes={classes} classId={classRecord?.classId || null} assignments={assignments} className="tw-btn tw-btn--sm">Choose</OpenStartingValues>
          </li>
        </ul>
      </section>
      <ClassSettingsList classRecord={classRecord} onOpenTab={onOpenTab} />
    </>
  );
}

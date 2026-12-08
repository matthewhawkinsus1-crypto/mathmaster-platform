/*
 * SETUP → CLASS SETTINGS (plan section 2 "Planning and setup"; audit finding
 * 18). Every per-class setting in one list, each one press from the screen
 * that holds it, opened on the class in the top bar. Nothing is read and
 * nothing is saved here (platform/teacher/nextView/classSettingsModel.js).
 */
import { CLASS_SETTING_GROUPS } from '../../../platform/teacher/nextView/classSettingsModel.js';
import { tabLabel, placeForTab } from '../../../platform/teacher/nextView/teacherPlaces.js';
import '../teacherWorkspace.css';
import './teacherNext.css';

export default function ClassSettingsList({ classRecord = null, onOpenTab }) {
  return (
    <div className="tn-home">
      <div className="tn-home__head">
        <h2 className="tn-home__title">Class settings</h2>
        <span className="tw-muted tw-small">{classRecord ? classRecord.name || classRecord.period : 'Choose a class in the top bar to open each screen on it'}</span>
      </div>
      <details className="tn-help">
        <summary>How this works</summary>
        <p>Each setting is kept on the screen that uses it. This list says where, and opens it. Nothing is changed from here.</p>
      </details>
      {CLASS_SETTING_GROUPS.map((group) => (
        <section key={group.id} aria-labelledby={`tn-settings-${group.id}`} className="tn-needs">
          <h3 id={`tn-settings-${group.id}`} className="tn-needs__title">{group.title}</h3>
          <ul className="tn-needs__list">
            {group.rows.map((row) => (
              <li key={row.id} className="tn-needs__row">
                <span className="tn-needs__what">
                  <strong>{row.label}</strong>
                  <span className="tw-muted"> · {row.what}</span>
                </span>
                <button type="button" className="tw-btn tw-btn--sm" onClick={() => onOpenTab(row.tab, row.view)} aria-label={`${row.label}: open ${placeForTab(row.tab).label}, ${tabLabel(row.tab, row.view)}`}>
                  {placeForTab(row.tab).label} → {tabLabel(row.tab, row.view)}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

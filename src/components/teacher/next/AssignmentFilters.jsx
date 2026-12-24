/*
 * PLAN → ASSIGNMENTS AND PLAN → LIBRARY: ONE FILTER (plan section 2,
 * "Planning and setup"). The folder and the kind of assignment are chosen
 * here or in the Library, and the other shows the same choice: both read and
 * set the one filter the workspace already keeps (`filter`).
 *
 * After the Library's Repair Center button: the lesson it named, with the
 * press that opens it. The workspace's own opener decides what is protected
 * (a lesson with student work), as it does from the lesson's menu.
 */
import { UNCATEGORIZED } from '../../../assignmentFolders';
import { SMART_VIEWS } from '../../../assignmentSmartViews';
import './teacherNext.css';

/** The filter with one part changed; null when nothing is left of it, which is how the workspace says "no filter". */
export const filterWith = (filter, change) => {
  const next = { folder: filter?.folder || '', smartView: filter?.smartView || '', ...change };
  return next.folder || next.smartView ? next : null;
};

export default function AssignmentFilters({ filter = null, onFilter, folderPaths = [], assignments = [], onRepair }) {
  const repair = filter?.requestedAction === 'repairCenter' ? assignments.find((assignment) => assignment.id === filter.assignmentId) : null;
  return (
    <div className="tn-filters">
      <label>Folder
        <select className="tw-input" value={filter?.folder || ''} onChange={(event) => onFilter(filterWith(filter, { folder: event.target.value }))}>
          <option value="">All folders</option>
          <option value={UNCATEGORIZED}>Uncategorized</option>
          {folderPaths.map((path) => <option key={path} value={path}>{path}</option>)}
        </select>
      </label>
      <label>Show
        <select className="tw-input" value={filter?.smartView || ''} onChange={(event) => onFilter(filterWith(filter, { smartView: event.target.value }))}>
          <option value="">Everything</option>
          {SMART_VIEWS.map((view) => <option key={view.id} value={view.id}>{view.label}</option>)}
        </select>
      </label>
      {(filter?.folder || filter?.smartView) && <button type="button" className="tw-btn tw-btn--sm" onClick={() => onFilter(null)}>Clear filter</button>}
      {repair && (
        <p className="tn-filters__repair" role="status">
          <span>Repair Center: <strong>{repair.title}</strong></span>
          <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" onClick={() => onRepair(repair)}>Open the questions</button>
          <button type="button" className="tw-btn tw-btn--sm" onClick={() => onFilter(filterWith(filter, {}))}>Not now</button>
        </p>
      )}
    </div>
  );
}

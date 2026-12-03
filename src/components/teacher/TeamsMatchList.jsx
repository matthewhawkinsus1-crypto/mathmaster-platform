import { memo, useCallback, useMemo, useState } from 'react';
import { teamsMatchConflicts, teamsMatchPayload, teamsMatchTable } from '../../platform/gradeTransfer/teamsSyncMatch.js';

/*
 * MATCH LESSONS TO ASSIGNMENTS ALREADY IN TEAMS, for one class of Grade
 * Export's "Automatic TEAMS sync" (teamsSyncMatch.js has the rules).
 *
 * One dropdown for each lesson section in each linked TEAMS section: over 200
 * of them for a class with two sections. The table is built once, from the
 * class's targets and what the server kept, and again only when one of those
 * changes; a choice redraws its own line and nothing else (MatchRow). It used
 * to rebuild every class's targets and redraw every dropdown of every class
 * on each choice (owner, 2026-12-02: "opening dropdowns to link assignments
 * … all sluggish").
 *
 * The choices are the teacher's own until Save: nothing is sent before it,
 * and a Save that fails leaves every choice as it was.
 */

const dueWords = (column) => (column.dueDate ? ` · due ${column.dueDate.slice(5).replace('-', '/')}` : '');

/*
 * One lesson section's dropdown. A class with two TEAMS sections has over
 * 200 of these, each listing every TEAMS assignment of its section: about
 * 4,000 <option>s, most of them never looked at, and making them was most of
 * the time the list took to open. So a dropdown starts with the two it can
 * show closed (the one chosen, and "New TEAMS assignment"), and gets the
 * whole list the moment the teacher reaches for it: on focus (the keyboard),
 * or as the pointer or a finger goes down on it, which is before the browser
 * opens it. From then on it keeps the whole list.
 */
const MatchRow = memo(function MatchRow({ row, selectId, value, columns, syncedName, conflicted, notSent, disabled, onChoose }) {
  const [reached, setReached] = useState(false);
  const reach = reached ? undefined : () => setReached(true);
  const listed = reached ? columns : columns.filter((column) => column.id === value);
  return (
    <li className="tw-stack" style={{ gap: 2 }} data-teams-match={row.key}>
      <label htmlFor={selectId} className="tw-strong" style={{ overflowWrap: 'anywhere' }}>{row.lesson}</label>
      {row.synced ? (
        <span className="tw-muted">The sync already writes to {syncedName ? `"${syncedName}"` : 'its TEAMS assignment'}.</span>
      ) : (
        <span className="tw-row" style={{ gap: 6, alignItems: 'center' }}>
          <select
            id={selectId}
            className="tw-input"
            style={{ flex: '1 1 240px', minWidth: 0, maxWidth: 420, boxSizing: 'border-box' }}
            value={value}
            disabled={disabled}
            aria-invalid={conflicted || undefined}
            data-match-key={row.key}
            data-all-options={reached || undefined}
            onFocus={reach}
            onPointerDown={reach}
            onMouseDown={reach}
            onTouchStart={reach}
            onKeyDown={reach}
            onChange={onChoose}
          >
            <option value="">New TEAMS assignment (the sync makes it)</option>
            {listed.map((column) => (
              <option key={column.id} value={column.id}>{column.name}{dueWords(column)}</option>
            ))}
          </select>
          {row.proposed && value === row.choice && <span className="tw-pill" data-tone="primary">Suggested</span>}
          {notSent && <span className="tw-pill" data-tone="neutral">Not sent to TEAMS: the sync makes and writes nothing for it</span>}
        </span>
      )}
    </li>
  );
});

function TeamsMatchList({
  classId,
  className = 'this class',
  // The class's sync targets, the same array until one changes.
  targets,
  // getTeamsSyncState's answer for the class.
  sections, teamsColumns, matches, columnMap, reviewed = false,
  // How each lesson goes to TEAMS ({ [targetKey]: { post } }, setTeamsSyncRoute).
  routes = null,
  saving = false,
  // (matches) => Promise<boolean>: true once the server kept them.
  onSave,
}) {
  const [choices, setChoices] = useState({});
  // Built from the class's own targets and what the server kept.
  const table = useMemo(
    () => teamsMatchTable({ targets: targets || [], sections, teamsColumns, matches, columnMap, reviewed }),
    [targets, sections, teamsColumns, matches, columnMap, reviewed],
  );
  const unread = table.filter((section) => !section.readAt).map((section) => section.sectionRef);
  const conflicts = useMemo(() => teamsMatchConflicts(table, choices), [table, choices]);
  const conflicted = useMemo(() => new Set(conflicts.flatMap((item) => item.keys)), [conflicts]);
  // One function for every dropdown, so a choice redraws only its own line.
  const choose = useCallback((event) => {
    const { matchKey } = event.currentTarget.dataset;
    const { value } = event.currentTarget;
    setChoices((current) => ({ ...current, [matchKey]: value }));
  }, []);
  const save = async () => {
    // Every lesson section of every section, matched or not.
    const kept = await onSave(teamsMatchPayload(table, choices));
    // Kept by the server: the table now shows them as saved. Not kept: the choices stay.
    if (kept) setChoices({});
  };

  return (
    <div className="tw-stack" style={{ gap: 8, marginTop: 6 }}>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        If you made assignments in TEAMS yourself for some of these lessons, match each one here, so the sync writes into
        yours instead of making a second one (which would count those grades twice). A matched assignment keeps your
        #Count and dates; MathMaster adds only final grades. A grade you entered is never lowered; a lower one is raised to MathMaster&apos;s
        grade. A lesson left on
        &quot;New TEAMS assignment&quot; gets one from the sync, unless you set it to Not sent in the TEAMS gradebook above. Suggestions are marked; check each before you save.
      </p>
      {unread.length > 0 && (
        <div role="status" className="tw-notice" data-tone="warning">
          MathMaster has not read TEAMS {unread.join(', ')} yet. In the MathMaster TEAMS extension, press Preview for this
          class (it changes nothing in TEAMS), then open this again.
        </div>
      )}
      {table.filter((section) => section.readAt).map((section) => {
        const columnName = new Map(section.columns.map((column) => [column.id, column.name]));
        return (
          <div key={section.sectionRef} className="tw-stack" style={{ gap: 6 }}>
            <span className="tw-small tw-strong">TEAMS {section.sectionRef}: {section.columns.length} assignment{section.columns.length === 1 ? '' : 's'} read</span>
            <ul className="tw-small" style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'grid', gap: 6 }} aria-label={`Lessons and TEAMS ${section.sectionRef} assignments for ${className}`}>
              {section.rows.map((row) => (
                <MatchRow
                  key={row.key}
                  row={row}
                  selectId={`teams-match-${classId}-${row.key}`}
                  value={Object.prototype.hasOwnProperty.call(choices, row.key) ? choices[row.key] : row.choice}
                  columns={section.columns}
                  syncedName={row.synced ? columnName.get(row.synced) || '' : ''}
                  conflicted={conflicted.has(row.key)}
                  notSent={routes?.[row.targetKey]?.post === 'none'}
                  disabled={saving}
                  onChoose={choose}
                />
              ))}
            </ul>
          </div>
        );
      })}
      {conflicts.length > 0 && (
        <div role="status" className="tw-notice" data-tone="warning">
          {conflicts.length === 1 ? 'One TEAMS assignment is' : `${conflicts.length} TEAMS assignments are`} matched to two lessons. Choose one lesson for each.
        </div>
      )}
      <div className="tw-row">
        <button
          type="button"
          className="tw-btn tw-btn--sm tw-btn--primary"
          disabled={saving || unread.length > 0 || conflicts.length > 0}
          title={unread.length ? 'Preview this class in the extension first' : undefined}
          onClick={save}
          data-teams-match-save
        >
          {saving ? 'Saving…' : 'Save matches'}
        </button>
      </div>
    </div>
  );
}

export default memo(TeamsMatchList);

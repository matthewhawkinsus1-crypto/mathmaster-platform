import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  auditRowWindow, auditSummary, buildTeamsAuditGrid, explainAuditCell, filterAuditGrid,
} from '../../platform/gradeTransfer/teamsAuditGrid.js';
import { getTeamsSyncMirror } from '../../platform/gradeTransfer/teamsSyncStore.js';
import { relativeTime } from '../../platform/gradeTransfer/teamsSyncPanelModel.js';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';
import './teamsAudit.css';

/*
 * THE TEAMS AUDIT GRID, inside one class of Grade Export's "Automatic TEAMS
 * sync" (phase 2b of docs/plans/2026-12-03-teams-make-up-rules.md): TEAMS's
 * gradebook as TEAMS lays it out, with every cell where MathMaster's grade
 * differs flagged and the reason in plain words. A cell opens "where this
 * grade comes from".
 *
 * It reads once, when opened: the one getTeamsSyncMirror call Grade Export's
 * gradebook already makes (the stored TEAMS copy and the mirror of the
 * stored targets). Nothing per cell. It only reads: it changes nothing in
 * MathMaster or TEAMS, and what the sync sends is not touched.
 *
 * Its own chunk (TeamsSyncClassCard lazy-loads it): nothing of it is on a
 * teacher's or a student's first load. A class of 35 by 40 is 1,400 cells;
 * past 60 students the rows are drawn as they scroll into view
 * (auditRowWindow). On a phone it is a list for one column at a time.
 */
const ROW_HEIGHT = 40;
const DEFAULT_API = Object.freeze({ getTeamsSyncMirror });

const useNarrow = () => {
  const query = '(max-width: 640px)';
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(query).matches === true);
  useEffect(() => {
    const media = window.matchMedia?.(query);
    if (!media) return undefined;
    const changed = () => setNarrow(media.matches);
    media.addEventListener?.('change', changed);
    return () => media.removeEventListener?.('change', changed);
  }, []);
  return narrow;
};

const cellLabel = (row, column, cell) => [
  `${row.label}, ${column.name}`,
  `TEAMS ${cell.teams || 'blank'}`,
  cell.reason.differs ? `differs: ${cell.reason.words}` : (cell.reason.words || ''),
  cell.reason.differs && cell.mathmaster !== '' ? `MathMaster ${cell.mathmaster}` : '',
].filter(Boolean).join('. ');

// One student's line. Drawn again only when its cells, the columns shown or
// the open cell change.
const AuditRow = memo(function AuditRow({ row, rowIndex, columns, shown, active, selected, onOpen }) {
  return (
    <tr data-audit-row={row.sis}>
      <th scope="row">
        {row.label}
        {!row.onRoster && <span className="tw-audit__meta">not on this TEAMS roster</span>}
      </th>
      {shown.map((columnIndex, position) => {
        const cell = row.cells[columnIndex];
        const column = columns[columnIndex];
        const isActive = active.row === rowIndex && active.col === position;
        const isSelected = selected?.sis === row.sis && selected?.columnId === column.id;
        return (
          <td key={column.id}>
            <button
              type="button"
              className="tw-audit__cell"
              tabIndex={isActive ? 0 : -1}
              data-r={rowIndex}
              data-c={position}
              data-differs={cell.reason.differs || undefined}
              data-reason={cell.reason.code}
              aria-pressed={isSelected}
              aria-label={cellLabel(row, column, cell)}
              onClick={() => onOpen(row, columnIndex, rowIndex, position)}
            >
              <span className="tw-audit__value">{cell.teams || '—'}</span>
              {cell.reason.differs && <span className="tw-audit__why">{cell.reason.words}</span>}
            </button>
          </td>
        );
      })}
    </tr>
  );
});

// Where this grade comes from.
function Explanation({ grid, open, onClose, panelRef }) {
  const { row, column, cell } = open;
  const lines = explainAuditCell({ grid, row, column, cell });
  return (
    <section ref={panelRef} tabIndex={-1} className="tw-audit__explain tw-small" aria-label="Where this grade comes from" data-audit-explain>
      <div className="tw-row" style={{ gap: 8, justifyContent: 'space-between', alignItems: 'baseline' }}>
        <strong style={{ overflowWrap: 'anywhere' }}>{row.label} · {column.name}</strong>
        <button type="button" className="tw-btn tw-btn--sm" onClick={onClose}>Close</button>
      </div>
      <div style={{ marginTop: 4 }}>
        TEAMS: <strong>{cell.teams || 'blank'}</strong>
        {cell.mathmaster !== '' && <> · MathMaster: <strong>{cell.mathmaster}</strong></>}
        {cell.reason.words && <> · <span data-audit-reason={cell.reason.code}>{cell.reason.words}</span></>}
      </div>
      <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>
    </section>
  );
}

function AuditTable({ grid, shown, rows, className, selected, onOpen }) {
  const scroller = useRef(null);
  const [scroll, setScroll] = useState({ top: 0, height: 600 });
  const [active, setActive] = useState({ row: 0, col: 0 });
  const onScroll = useCallback((event) => {
    const { scrollTop, clientHeight } = event.currentTarget;
    setScroll((current) => (Math.abs(current.top - scrollTop) < ROW_HEIGHT / 2 && current.height === clientHeight ? current : { top: scrollTop, height: clientHeight }));
  }, []);
  const windowed = auditRowWindow({ count: rows.length, rowHeight: ROW_HEIGHT, scrollTop: scroll.top, height: scroll.height });
  const columns = grid.columns;
  // Arrow keys move between cells (one stop in the tab order for the grid).
  const onKeyDown = (event) => {
    const moves = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0], Home: [0, -Infinity], End: [0, Infinity] };
    const move = moves[event.key];
    const from = event.target?.dataset;
    if (!move || from?.r === undefined) return;
    event.preventDefault();
    const clamp = (value, max) => Math.max(0, Math.min(max, value));
    const row = clamp(Number(from.r) + move[0], rows.length - 1);
    const col = clamp(Number(from.c) + (Number.isFinite(move[1]) ? move[1] : (move[1] > 0 ? shown.length : -shown.length)), shown.length - 1);
    setActive({ row, col });
    const box = scroller.current;
    if (box && (row * ROW_HEIGHT < box.scrollTop || (row + 1) * ROW_HEIGHT > box.scrollTop + box.clientHeight - ROW_HEIGHT)) box.scrollTop = Math.max(0, (row - 2) * ROW_HEIGHT);
    // At once when the cell is drawn, so a quick second key starts from it;
    // after the next frame when the window of rows has to move first.
    const target = box?.querySelector(`[data-r="${row}"][data-c="${col}"]`);
    if (target) target.focus();
    else requestAnimationFrame(() => box?.querySelector(`[data-r="${row}"][data-c="${col}"]`)?.focus());
  };
  const open = useCallback((row, columnIndex, rowIndex, position) => { setActive({ row: rowIndex, col: position }); onOpen(row, columnIndex); }, [onOpen]);
  return (
    <div ref={scroller} className="tw-audit__scroll" onScroll={onScroll} onKeyDown={onKeyDown} data-audit-grid={grid.sectionRef}>
      <table className="tw-audit__table" aria-label={`TEAMS ${grid.sectionRef} audit for ${className}`} aria-rowcount={rows.length + 1}>
        <thead>
          <tr>
            <th scope="col">Student</th>
            {shown.map((index) => {
              const column = columns[index];
              return (
                <th key={column.id} scope="col" data-audit-column={column.id}>
                  {column.name}
                  <span className="tw-audit__meta">
                    {[column.category, column.due, column.count === 0 ? '#Count 0' : '', column.source === 'teams' ? 'TEAMS only' : column.source === 'missing' ? 'not in TEAMS yet' : ''].filter(Boolean).join(' · ')}
                  </span>
                  {column.mismatches > 0 && <span className="tw-audit__count" data-audit-mismatches>{column.mismatches} differ{column.mismatches === 1 ? 's' : ''}</span>}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {windowed.before > 0 && <tr aria-hidden="true" style={{ height: windowed.before }}><td colSpan={shown.length + 1} /></tr>}
          {rows.slice(windowed.start, windowed.end).map((row, offset) => (
            <AuditRow
              key={row.sis}
              row={row}
              rowIndex={windowed.start + offset}
              columns={columns}
              shown={shown}
              active={active.row === windowed.start + offset ? active : NO_ACTIVE}
              selected={selected?.sis === row.sis ? selected : null}
              onOpen={open}
            />
          ))}
          {windowed.after > 0 && <tr aria-hidden="true" style={{ height: windowed.after }}><td colSpan={shown.length + 1} /></tr>}
        </tbody>
      </table>
    </div>
  );
}
const NO_ACTIVE = Object.freeze({ row: -1, col: -1 });

// The phone's version: one column at a time, a student per line.
function AuditList({ grid, columnIndex, rows, selected, onOpen }) {
  const column = grid.columns[columnIndex];
  if (!column) return null;
  return (
    <ul className="tw-audit__list" aria-label={`${column.name}: TEAMS beside MathMaster`} data-audit-list={column.id}>
      {rows.map((row) => {
        const cell = row.cells[columnIndex];
        return (
          <li key={row.sis}>
            <button type="button" data-differs={cell.reason.differs || undefined} data-reason={cell.reason.code} aria-pressed={selected?.sis === row.sis && selected?.columnId === column.id} onClick={() => onOpen(row, columnIndex)}>
              <span className="tw-strong" style={{ overflowWrap: 'anywhere' }}>{row.label}</span>
              <span className="tw-strong">{cell.teams || '—'}</span>
              <span className="tw-small" style={{ gridColumn: '1 / -1', color: cell.reason.differs ? 'var(--mm-warning-text)' : 'var(--mm-text-muted)' }}>
                {cell.reason.differs ? `≠ ${cell.reason.words}${cell.mathmaster !== '' ? ` · MathMaster ${cell.mathmaster}` : ''}` : (cell.reason.words || 'Same in TEAMS and MathMaster')}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default function TeamsAuditGrid({ classId, className = 'this class', buildTargets = () => [], labelFor, studentIdFor = () => '', api = DEFAULT_API, extraCreditWrites = true }) {
  const [loaded, setLoaded] = useState(null);
  const [error, setError] = useState('');
  const [sectionRef, setSectionRef] = useState('');
  const [onlyMismatches, setOnlyMismatches] = useState(false);
  const [which, setWhich] = useState('all');
  const [selected, setSelected] = useState(null);
  const narrow = useNarrow();
  const panelRef = useRef(null);
  const returnTo = useRef(null);

  const load = useCallback(async () => {
    try {
      const value = await api.getTeamsSyncMirror({ classId });
      setLoaded(value);
      setError('');
    } catch (failure) {
      setError(`The audit grid could not load: ${teacherErrorSentence(failure)}`);
    }
  }, [api, classId]);
  useEffect(() => { load(); }, [load]);

  const sections = useDeferredValue(loaded?.sections);
  const targets = useMemo(() => (sections ? buildTargets(classId) || [] : null), [sections, classId, buildTargets]);
  const grids = useMemo(() => (sections ? buildTeamsAuditGrid({
    sections, routes: loaded?.routes, selection: loaded?.selection, makeupRules: loaded?.makeupRules || {}, makeups: loaded?.makeups || {},
    targets, studentIdFor, labelFor, extraCreditWrites,
  }) : null), [sections, targets, extraCreditWrites]); // eslint-disable-line react-hooks/exhaustive-deps
  const grid = grids?.find((entry) => entry.sectionRef === sectionRef) || grids?.[0] || null;
  // On a phone one column is shown: the one chosen, else the first that differs.
  const phoneColumn = useMemo(() => {
    if (!grid?.read) return -1;
    const chosen = grid.columns.findIndex((column) => column.id === which);
    if (chosen >= 0) return chosen;
    const differing = grid.columns.findIndex((column) => column.mismatches > 0);
    return differing >= 0 ? differing : 0;
  }, [grid, which]);
  const filtered = useMemo(() => (grid?.read
    ? filterAuditGrid(grid, { columns: narrow ? (grid.columns[phoneColumn]?.id || 'all') : which, onlyMismatches })
    : { columns: [], rows: [] }), [grid, which, onlyMismatches, narrow, phoneColumn]);

  const openCell = useCallback((row, columnIndex) => {
    returnTo.current = document.activeElement;
    setSelected({ sis: row.sis, columnId: grid.columns[columnIndex].id });
  }, [grid]);
  const open = useMemo(() => {
    if (!selected || !grid?.read) return null;
    const row = grid.rows.find((entry) => entry.sis === selected.sis);
    const index = grid.columns.findIndex((column) => column.id === selected.columnId);
    return row && index >= 0 ? { row, column: grid.columns[index], cell: row.cells[index] } : null;
  }, [grid, selected]);
  useEffect(() => { if (open) panelRef.current?.focus(); }, [open]);
  const close = () => { setSelected(null); requestAnimationFrame(() => returnTo.current?.focus?.()); };

  if (error && !loaded) return <div role="alert" className="tw-notice" data-tone="danger">{error}</div>;
  if (!grids) return <div role="status" className="tw-small tw-muted">Loading the audit grid…</div>;
  if (!grids.length) return <p className="tw-small tw-muted" style={{ margin: 0 }}>Link this class to its TEAMS section first.</p>;

  return (
    <div className="tw-stack" style={{ gap: 10, marginTop: 6, minWidth: 0 }} data-teams-audit={classId}>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        TEAMS&apos;s gradebook as it was last read, in TEAMS&apos;s order. A shaded cell is one where MathMaster&apos;s grade differs, with the reason. Choose a cell to see where its grade comes from. This only reads: it changes nothing in TEAMS or MathMaster.
      </p>
      <div className="tw-audit__toolbar tw-small">
        {grids.length > 1 && (
          <label>
            TEAMS section
            <select className="tw-input" value={grid.sectionRef} onChange={(event) => { setSectionRef(event.target.value); setSelected(null); setWhich('all'); }}>
              {grids.map((entry) => <option key={entry.sectionRef} value={entry.sectionRef}>{entry.sectionRef}{entry.read ? ` (${entry.mismatches} differ)` : ' (not read)'}</option>)}
            </select>
          </label>
        )}
        <label>
          <input type="checkbox" checked={onlyMismatches} onChange={(event) => setOnlyMismatches(event.target.checked)} />
          Only differences
        </label>
        {grid.read && (
          <label>
            {narrow ? 'Column' : 'Columns'}
            <select className="tw-input" value={narrow ? (grid.columns[phoneColumn]?.id || '') : which} onChange={(event) => setWhich(event.target.value)} data-audit-columns>
              {!narrow && <option value="all">Every column ({grid.columns.length})</option>}
              {!narrow && <option value="mathmaster">MathMaster&apos;s columns</option>}
              {!narrow && <option value="teams">Only in TEAMS</option>}
              {grid.columns.map((column) => (
                <option key={column.id} value={column.id}>{narrow ? '' : 'Only: '}{column.name}{column.mismatches ? ` (${column.mismatches} differ)` : ''}</option>
              ))}
            </select>
          </label>
        )}
        <button type="button" className="tw-btn tw-btn--sm" onClick={load}>Refresh</button>
      </div>
      {!grid.read ? (
        <div role="status" className="tw-notice tw-small" data-tone="warning">
          {grid.tooLarge ? `TEAMS ${grid.sectionRef} has too many grades to keep a copy of.` : `TEAMS ${grid.sectionRef} has not been read yet. Press Preview in the MathMaster TEAMS extension; it changes nothing in TEAMS.`}
        </div>
      ) : (
        <>
          <p className="tw-small" style={{ margin: 0 }} data-audit-summary>
            <strong>TEAMS {grid.sectionRef}</strong>, read {relativeTime(grid.readAt)}: {auditSummary(grid)}.
            {grid.rows.some((row) => !row.onRoster) && ' Students with a MathMaster grade who are not on this TEAMS roster are listed last.'}
          </p>
          {open && <Explanation grid={grid} open={open} onClose={close} panelRef={panelRef} />}
          {filtered.rows.length === 0 || filtered.columns.length === 0 ? (
            <p className="tw-small tw-muted" style={{ margin: 0 }} role="status">{onlyMismatches ? 'No differences here.' : 'Nothing to show.'}</p>
          ) : narrow ? (
            <AuditList grid={grid} columnIndex={phoneColumn} rows={filtered.rows} selected={selected} onOpen={openCell} />
          ) : (
            <AuditTable grid={grid} shown={filtered.columns} rows={filtered.rows} className={className} selected={selected} onOpen={openCell} />
          )}
        </>
      )}
    </div>
  );
}

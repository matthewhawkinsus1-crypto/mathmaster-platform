/*
 * TEAMS → Routes & make-ups in the new view: one line a lesson, found by name
 * or by kind; a press opens that lesson's own controls. The controls are
 * TeamsRoutingScreen's (`drawLine`), with its handlers and its saves: this
 * file finds and folds, and changes nothing.
 */
import { useState } from 'react';
import { ROUTE_FILTERS, filterRoutes, routeFacts } from '../../../platform/teacher/nextView/routesModel.js';
import './teacherNext.css';

// A marking period of lessons for one class; the rest are one press away.
const FIRST = 30;

export default function RoutesList({ lines, counts, className, drawLine, onRefresh, notice = null }) {
  const [only, setOnly] = useState('all');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(null);
  const [all, setAll] = useState(false);
  const kept = filterRoutes(lines, { only, search });
  const shown = all ? kept : kept.slice(0, FIRST);
  return (
    <div className="tw-stack" style={{ gap: 10, minWidth: 0 }}>
      <div className="tn-filters">
        <label>Find a lesson<input className="tw-input" type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <label>
          Show
          <select className="tw-input" value={only} onChange={(event) => setOnly(event.target.value)}>
            {ROUTE_FILTERS.map((entry) => <option key={entry.id} value={entry.id}>{entry.label} ({lines.filter(entry.keeps).length})</option>)}
          </select>
        </label>
        <button type="button" className="tw-btn tw-btn--sm" onClick={onRefresh}>Refresh</button>
      </div>
      {counts.unmatched > 0 && <p className="tw-small" style={{ margin: 0 }}><strong>{counts.unmatched} unmatched:</strong> the next sync makes a new TEAMS assignment for {counts.unmatched === 1 ? 'it' : 'each'}, unless you match {counts.unmatched === 1 ? 'it' : 'one'} to your own.</p>}
      {notice}
      <ul className="tn-routes" aria-label={`How ${className}'s lessons and TEAMS assignments are routed`}>
        {shown.map((line) => (
          <li key={line.key} data-unmatched={line.unmatched && line.kind === 'lesson' ? '' : undefined}>
            <button type="button" className="tn-routes__line" aria-expanded={open === line.key} onClick={() => setOpen(open === line.key ? null : line.key)}>
              <span className="tn-routes__name">{line.name}</span>
              <span className="tn-routes__due">{line.due ? line.due.replace(/^\d{4}-0?(\d+)-0?(\d+)$/, '$1/$2') : ''}</span>
              <span className="tn-routes__facts">{routeFacts(line).map((fact) => <span key={fact.text} className="tw-pill" data-tone={fact.tone || undefined}>{fact.text}</span>)}</span>
            </button>
            {open === line.key && <ul className="tw-route__list">{drawLine(line)}</ul>}
          </li>
        ))}
      </ul>
      {kept.length === 0 && <p className="tw-small tw-muted" style={{ margin: 0 }}>Nothing matches.</p>}
      {kept.length > shown.length && <button type="button" className="tw-btn tw-btn--sm" style={{ justifySelf: 'start' }} onClick={() => setAll(true)}>Show all {kept.length}</button>}
    </div>
  );
}

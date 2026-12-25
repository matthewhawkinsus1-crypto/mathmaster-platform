import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { describeAuthError, teacherAdmin } from '../../auth/authService';
import { skipTarget } from '../common/skipTarget.js';
import { districtSetting } from '../../platform/district/districtSettings.js';
import { YourSchoolFacts } from '../../platform/admin/yourSchoolFacts.js';
import { schoolIdentity } from '../../platform/admin/schoolIdentity.js';
import {
  SCHOOL_PLACES, currentMarkingPeriodLabel, schoolCounts, timeZoneLabel, todaysBells, whatIsMissing,
} from '../../platform/admin/yourSchoolModel.js';

/*
 * "YOUR SCHOOL" (docs/plans/2026-12-23-school-page-design.md, the first slice).
 *
 * One page to read: which school this is, its settings, and what is missing. It
 * changes nothing. It shows facts and counts, never a person: the list it counts
 * is the one Classes & rosters reads, and only the counts are kept.
 */

const card = { border: '1px solid var(--mm-border)', borderRadius: 12, padding: '18px 20px', marginBottom: 18, background: 'var(--mm-surface)', textAlign: 'left' };
const heading = { margin: 0, fontSize: 'calc(17 * var(--mm-px))', color: 'var(--mm-text-strong)' };
const label = { margin: 0, fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text-muted)' };
const value = { margin: '3px 0 0', fontSize: 'calc(16 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text-strong)' };
const link = { minHeight: 44, padding: '0 14px', border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontSize: 'calc(14 * var(--mm-px))', fontWeight: 700, cursor: 'pointer' };
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: 16, margin: '14px 0 0' };

const NOT_SET = 'Not set yet';
const DAY = { A: 'A day', B: 'B day', special: 'Special schedule', weekend: 'Weekend' };

function Fact({ name, children }) {
  return <div><dt style={label}>{name}</dt><dd style={value}>{children}</dd></div>;
}

export default function YourSchool({ onOpenSection, onOpenScreen }) {
  const { classSchedule, gradingPeriodSettings, now } = useContext(YourSchoolFacts);
  const [counts, setCounts] = useState(null);
  const [error, setError] = useState(null);
  const read = useCallback(async () => {
    setError(null);
    try {
      setCounts(schoolCounts(await teacherAdmin.listSignInAccess()));
    } catch (caught) {
      setError(describeAuthError(caught));
    }
  }, []);
  useEffect(() => { read(); }, [read]);
  // A button here leaves with the page. Its focus goes to the screen it opened, or a keyboard starts again at the top.
  const opened = useRef(false);
  useEffect(() => () => {
    const target = opened.current && (document.querySelector('main [role="tabpanel"]') || skipTarget(document));
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    // A whole section is entered, not pressed: no ring, as for the main region (index.css).
    if (target.matches('[role="tabpanel"]')) target.style.outline = 'none';
    target.focus();
  }, []);

  const { name, demo } = schoolIdentity();
  const timeZone = districtSetting('timeZone');
  const bells = todaysBells({ classSchedule, now, timeZone });
  const missing = counts ? whatIsMissing({ counts, classSchedule, gradingPeriodSettings }) : [];
  const placeButton = (id) => {
    const { label: screen, section, tab } = SCHOOL_PLACES[id];
    const press = () => {
      opened.current = true;
      if (section) onOpenSection(section);
      else onOpenScreen(tab);
    };
    return <button type="button" onClick={press} style={link}>Open {screen}</button>;
  };

  return (
    <div>
      <section aria-labelledby="your-school-name" style={card}>
        {demo && <p style={{ display: 'inline-block', margin: '0 0 10px', padding: '4px 10px', borderRadius: 8, background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700 }}>Demo school: made-up people</p>}
        <h2 id="your-school-name" style={{ margin: 0, fontSize: 'calc(22 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>{name || 'Your school'}</h2>
        <dl style={grid}>
          {!name && <Fact name="School name">{NOT_SET}</Fact>}
          <Fact name="Time zone">{timeZoneLabel(timeZone, now)}</Fact>
          <Fact name="Current marking period">{currentMarkingPeriodLabel(gradingPeriodSettings) || NOT_SET}</Fact>
          <Fact name="Periods in a day">{districtSetting('periodsPerDay')}</Fact>
        </dl>
        <div style={{ marginTop: 16 }}>{placeButton('grades')}</div>
      </section>

      <section aria-labelledby="your-school-bells" style={card}>
        <h2 id="your-school-bells" style={heading}>Today&apos;s bell schedule: {DAY[bells.kind] || NOT_SET}</h2>
        {bells.periods.length > 0 ? (
          <ul style={{ ...grid, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 10, padding: 0, listStyle: 'none' }}>
            {bells.periods.map(({ period, start, end }) => <li key={period} style={{ color: 'var(--mm-text)', fontSize: 'calc(15 * var(--mm-px))' }}><strong style={{ display: 'block' }}>{period}</strong>{start} to {end}</li>)}
          </ul>
        ) : (
          <p style={{ margin: '10px 0 0', color: 'var(--mm-text)', fontSize: 'calc(15 * var(--mm-px))' }}>No class period is timed for today.</p>
        )}
        <div style={{ marginTop: 16 }}>{placeButton('bells')}</div>
      </section>

      <section aria-labelledby="your-school-counts" style={card}>
        <h2 id="your-school-counts" style={heading}>Classes and people</h2>
        {error ? (
          <div role="alert" style={{ marginTop: 12, color: 'var(--mm-error-text)', fontSize: 'calc(15 * var(--mm-px))' }}>
            <p style={{ margin: '0 0 10px' }}>The counts could not be read. {error}</p>
            <button type="button" onClick={read} style={link}>Try again</button>
          </div>
        ) : !counts ? (
          <p role="status" style={{ margin: '10px 0 0', color: 'var(--mm-text-muted)' }}>Counting…</p>
        ) : (
          <>
            <dl style={grid}>
              <Fact name="Classes">{counts.classes}</Fact>
              <Fact name="Teacher accounts">{counts.teachers}</Fact>
              <Fact name="Students">{counts.students}</Fact>
            </dl>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>{placeButton('rosters')}{placeButton('accounts')}</div>
          </>
        )}
      </section>

      {counts && !error && (
        <section aria-labelledby="your-school-missing" style={card}>
          <h2 id="your-school-missing" style={heading}>What is missing</h2>
          {missing.length ? (
            <ul style={{ margin: '12px 0 0', padding: 0, listStyle: 'none' }}>
              {missing.map((item) => (
                <li key={item.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '8px 0', borderTop: '1px solid var(--mm-border-soft)', color: 'var(--mm-text)', fontSize: 'calc(15 * var(--mm-px))' }}>
                  <span>{item.text}</span>{placeButton(item.goTo)}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ margin: '10px 0 0', color: 'var(--mm-text)', fontSize: 'calc(15 * var(--mm-px))' }}>Every class has a teacher and students, every student has a class, and bell times and a marking period are set.</p>
          )}
        </section>
      )}
    </div>
  );
}

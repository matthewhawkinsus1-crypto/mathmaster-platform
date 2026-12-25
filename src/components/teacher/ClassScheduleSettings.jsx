import React, { useMemo, useState } from 'react';
import {
  CLASS_PERIODS,
  getScheduleDayType,
  lateDayTypeNotice,
  localDateKey,
  normalizeSchedule,
  setScheduleDayTypeOverride,
} from '../../assignmentLifecycle.js';
import { bellTimesToFix } from '../../platform/admin/bellTimesToFix.js';

const buttonBase = {
  minHeight: 44,
  padding: '9px 14px',
  borderRadius: 8,
  fontWeight: 900,
  cursor: 'pointer',
};

const inputStyle = {
  minHeight: 40,
  fontSize: 'calc(16 * var(--mm-px))',
  padding: '6px 8px',
  border: '1px solid var(--mm-border)',
  borderRadius: 7,
  background: 'var(--mm-surface)',
};

const clonePeriods = (periods = {}) => JSON.parse(JSON.stringify(periods));

const PeriodTable = ({ periods, classPeriods, onChange }) => (
  <div role="region" aria-label="Class period schedule" tabIndex={0} style={{ overflowX: 'auto' }}>
    <table style={{ width: '100%', minWidth: 560, borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ background: 'var(--mm-surface-sunken)' }}>
          <th style={{ padding: 11, textAlign: 'left' }}>Period</th>
          <th>Meets</th>
          <th>Start</th>
          <th>End</th>
        </tr>
      </thead>
      <tbody>
        {classPeriods.map((period) => {
          const item = periods?.[period] || {};
          return (
            <tr key={period} style={{ borderBottom: '1px solid var(--mm-border-soft)' }}>
              <td style={{ padding: 11, fontWeight: 800 }}>{period}</td>
              <td style={{ textAlign: 'center' }}>
                <input
                  type="checkbox"
                  checked={Boolean(item.enabled)}
                  onChange={(event) => onChange(period, 'enabled', event.target.checked)}
                  aria-label={`${period} meets on this day`}
                  style={{ width: 20, height: 20 }}
                />
              </td>
              <td style={{ textAlign: 'center' }}>
                <input type="time" value={item.start || ''} onChange={(event) => onChange(period, 'start', event.target.value)} style={inputStyle} aria-label={`${period} start time`} />
              </td>
              <td style={{ textAlign: 'center' }}>
                <input type="time" value={item.end || ''} onChange={(event) => onChange(period, 'end', event.target.value)} style={inputStyle} aria-label={`${period} end time`} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default function ClassScheduleSettings({
  schedule: scheduleValue,
  onChange,
  onSave,
  classPeriods = CLASS_PERIODS,
  nowValue = Date.now(),
}) {
  const schedule = useMemo(() => normalizeSchedule(scheduleValue), [scheduleValue]);
  const today = nowValue instanceof Date ? nowValue : new Date(nowValue);
  const todayKey = localDateKey(today);
  const todayState = getScheduleDayType(schedule, today);
  // TC01 (the owner, 2026-10-23): periods that had already ended when today's
  // A/B day is set never had class time, so a Test set for one of them waits
  // for a new Test day. Said here, where the day is chosen, before saving.
  const lateNotice = lateDayTypeNotice({ schedule, nowValue: today, classPeriods });
  const [editingDayType, setEditingDayType] = useState(todayState.dayType || 'A');
  // Said once Save is pressed, and gone as soon as the times are put right.
  const [saveRefused, setSaveRefused] = useState(false);
  const toFix = saveRefused ? bellTimesToFix(schedule, todayKey, classPeriods) : '';
  const save = () => {
    const refused = Boolean(bellTimesToFix(schedule, todayKey, classPeriods));
    setSaveRefused(refused);
    if (!refused) onSave?.();
  };
  const dayPeriods = schedule.daySchedules?.[editingDayType]?.periods || {};
  const todayOverride = schedule.modifiedSchedules?.[todayKey]?.periods || null;

  const push = (next) => onChange?.(normalizeSchedule(next));

  // The times below follow the day today now is, so they are not typed into the other day. Clear goes back to the
  // week's pattern; a day with none (a Friday) leaves them where they are.
  const setTodayDayType = (dayType) => {
    const next = setScheduleDayTypeOverride(schedule, today, dayType);
    push(next);
    const now = getScheduleDayType(next, today).dayType;
    if (now) setEditingDayType(now);
  };

  const updateDayPeriod = (period, field, value) => {
    push({
      ...schedule,
      daySchedules: {
        ...schedule.daySchedules,
        [editingDayType]: {
          ...(schedule.daySchedules?.[editingDayType] || {}),
          periods: {
            ...dayPeriods,
            [period]: { ...(dayPeriods?.[period] || {}), [field]: value },
          },
        },
      },
    });
  };

  const createTodayModifiedSchedule = () => {
    const baseType = todayState.dayType || editingDayType;
    const basePeriods = schedule.daySchedules?.[baseType]?.periods || schedule.periods;
    push({
      ...schedule,
      modifiedSchedules: {
        ...schedule.modifiedSchedules,
        [todayKey]: { periods: clonePeriods(basePeriods) },
      },
    });
  };

  const updateTodayPeriod = (period, field, value) => {
    const source = todayOverride || schedule.daySchedules?.[todayState.dayType || editingDayType]?.periods || schedule.periods;
    push({
      ...schedule,
      modifiedSchedules: {
        ...schedule.modifiedSchedules,
        [todayKey]: {
          periods: {
            ...clonePeriods(source),
            [period]: { ...(source?.[period] || {}), [field]: value },
          },
        },
      },
    });
  };

  const removeTodayModifiedSchedule = () => {
    const modifiedSchedules = { ...schedule.modifiedSchedules };
    delete modifiedSchedules[todayKey];
    push({ ...schedule, modifiedSchedules });
  };

  const dayName = today.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  const fixedWeekday = [1, 2, 3, 4].includes(today.getDay());

  return (
    <section style={{ marginTop: 22, border: '1px solid var(--mm-tint-border)', borderRadius: 12, background: 'var(--mm-surface)', overflow: 'hidden' }}>
      <div style={{ padding: '17px 18px', background: 'var(--mm-surface-tint)', borderBottom: '1px solid var(--mm-tint-border)' }}>
        <h3 style={{ margin: 0, color: 'var(--mm-text-strong)' }}>A/B Bell Schedule</h3>
        <p style={{ margin: '6px 0 0', color: 'var(--mm-text-muted)', lineHeight: 1.5 }}>
          Monday and Wednesday resolve to A Day. Tuesday and Thursday resolve to B Day. Friday is left for you to choose because it alternates.
        </p>
      </div>

      <div style={{ padding: 18 }}>
        <section style={{ padding: 15, borderRadius: 10, background: todayState.dayType ? 'var(--mm-primary-soft)' : 'var(--mm-warning-soft)', border: `1px solid ${todayState.dayType ? 'var(--mm-primary-border)' : '#f9ab00'}` }}>
          <strong style={{ display: 'block', color: todayState.dayType ? 'var(--mm-primary-text)' : 'var(--mm-warning-text)' }}>
            {dayName}: {todayState.dayType ? `${todayState.dayType} Day` : 'A/B day needs to be selected'}
          </strong>
          <p style={{ margin: '6px 0 10px', color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))' }}>
            {todayState.source === 'override'
              ? 'This date has a manual A/B override.'
              : fixedWeekday
                ? 'This comes from the normal Monday–Thursday pattern. You can override today if the school changes the calendar.'
                : 'Choose the actual Friday schedule before class so DOL timing uses the correct period.'}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['A', 'B'].map((dayType) => (
              <button
                key={dayType}
                type="button"
                onClick={() => setTodayDayType(dayType)}
                style={{
                  ...buttonBase,
                  border: todayState.dayType === dayType ? '2px solid #174ea6' : '1px solid var(--mm-primary-border)',
                  background: todayState.dayType === dayType ? '#174ea6' : 'var(--mm-surface)',
                  color: todayState.dayType === dayType ? '#fff' : 'var(--mm-primary-text)',
                }}
              >
                Use {dayType} Day Today
              </button>
            ))}
            {todayState.source === 'override' && (
              <button type="button" onClick={() => setTodayDayType(null)} style={{ ...buttonBase, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', color: 'var(--mm-text)' }}>
                Clear Today Override
              </button>
            )}
          </div>
          {lateNotice && (
            <p role="status" data-late-day-type="" style={{ margin: '10px 0 0', padding: '8px 10px', borderRadius: 8, background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)', fontWeight: 700, fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5 }}>
              {lateNotice}
            </p>
          )}
        </section>

        <section style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <div>
              <strong>Edit normal bell times</strong>
              <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', marginTop: 3 }}>Only mark periods that actually meet on that day.</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['A', 'B'].map((dayType) => (
                <button
                  key={dayType}
                  type="button"
                  onClick={() => setEditingDayType(dayType)}
                  style={{
                    ...buttonBase,
                    minWidth: 86,
                    border: editingDayType === dayType ? '2px solid #174ea6' : '1px solid var(--mm-border)',
                    background: editingDayType === dayType ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
                    color: 'var(--mm-primary-text)',
                  }}
                >
                  {dayType} Day
                </button>
              ))}
            </div>
          </div>
          <PeriodTable periods={dayPeriods} classPeriods={classPeriods} onChange={updateDayPeriod} />
        </section>

        <details style={{ marginTop: 20, border: '1px solid var(--mm-warning-border-soft)', borderRadius: 10, background: 'var(--mm-warning-subtle)' }}>
          <summary style={{ padding: 14, cursor: 'pointer', fontWeight: 900, color: 'var(--mm-warning-text)' }}>Special bell schedule for today (optional)</summary>
          <div style={{ padding: '0 14px 14px' }}>
            <p style={{ color: 'var(--mm-text-muted)', lineHeight: 1.5, fontSize: 'calc(13 * var(--mm-px))' }}>
              Use this only for an assembly, testing day, early release, or another one-day bell-time change. It overrides the selected A/B schedule for {todayKey} only.
            </p>
            {!todayOverride ? (
              <button type="button" onClick={createTodayModifiedSchedule} style={{ ...buttonBase, border: '1px solid #f9ab00', background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)' }}>Create Today&apos;s Special Times</button>
            ) : (
              <>
                <PeriodTable periods={todayOverride} classPeriods={classPeriods} onChange={updateTodayPeriod} />
                <button type="button" onClick={removeTodayModifiedSchedule} style={{ ...buttonBase, marginTop: 12, border: '1px solid #d93025', background: 'var(--mm-surface)', color: 'var(--mm-danger)' }}>Remove Today&apos;s Special Times</button>
              </>
            )}
          </div>
        </details>

        {toFix && <p role="alert" style={{ margin: '20px 0 0', color: 'var(--mm-error-text)', fontWeight: 700, lineHeight: 1.5 }}>{toFix}</p>}
        <button type="button" onClick={save} style={{ ...buttonBase, marginTop: 20, border: 0, background: '#1a73e8', color: '#fff' }}>
          Save A/B Schedule
        </button>
      </div>
    </section>
  );
}

import { Fragment, useMemo, useState } from 'react';
import { buildAdaptivePreview } from '../../platform/assignments/adaptivePreview.js';
import MathText from '../common/MathText.jsx';
import './adaptivePreview.css';

/*
 * WHAT THREE DIFFERENT STUDENTS WOULD ACTUALLY RECEIVE.
 *
 * Every number on this screen comes from one call to the real adaptation
 * engine, per question per student — the same call the runtime makes when a
 * child opens the assignment. See the note at the top of adaptivePreview.js for
 * why that matters more than it sounds like it should.
 *
 * The design decision worth naming: a row where nothing varies is shown, and
 * shown as not varying. The tempting alternative is to hide those rows so the
 * preview looks like it is doing something, which is precisely how a teacher
 * ends up publishing an assignment they believe adapts and which does not.
 */

const VARY_TONE = {
  true: { bg: 'var(--mm-accent-soft)', fg: 'var(--mm-accent-text)', border: 'var(--mm-accent-border)' },
  false: { bg: 'var(--mm-surface-control)', fg: 'var(--mm-text-muted)', border: 'var(--mm-border)' },
};

export default function AdaptivePreview({
  assignment = null,
  questions = [],
  courseId = 'algebra1',
  honors = false,
}) {
  const [openRow, setOpenRow] = useState(null);

  const preview = useMemo(
    () => buildAdaptivePreview({ assignment, questions, courseId, honors }),
    [assignment, questions, courseId, honors],
  );

  if (!preview.rows.length) {
    return (
      <section style={{ padding: '15px 17px', border: '1px solid var(--mm-border)', borderRadius: 10, background: 'var(--mm-surface)' }}>
        <h4 aria-level={3} style={{ margin: 0, fontSize: 'calc(15 * var(--mm-px))' }}>Adaptive preview</h4>
        <p style={{ margin: '5px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>{preview.summary.headline}</p>
      </section>
    );
  }

  return (
    <section style={{ border: '1px solid var(--mm-border)', borderRadius: 10, background: 'var(--mm-surface)', overflow: 'hidden' }}>
      <header style={{ padding: '15px 17px 12px', borderBottom: '1px solid var(--mm-border-soft)' }}>
        <h4 aria-level={3} style={{ margin: 0, fontSize: 'calc(15 * var(--mm-px))' }}>Adaptive preview</h4>
        <p style={{ margin: '5px 0 0', fontSize: 'calc(13.5 * var(--mm-px))', color: 'var(--mm-text-strong)', lineHeight: 1.5, maxWidth: '68ch' }}>
          {preview.summary.headline}
        </p>
        <p style={{ margin: '6px 0 0', fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.5, maxWidth: '68ch' }}>
          Run through the real adaptation engine against three simulated students, not a demonstration.
          If this preview shows nothing changing, nothing will change for your class either.
        </p>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 11 }}>
          {preview.students.map((student) => (
            <div key={student.id} style={{ fontSize: 'calc(12 * var(--mm-px))' }}>
              <div style={{ fontWeight: 900, color: 'var(--mm-text-strong)' }}>{student.label}</div>
              <div style={{ color: 'var(--mm-text-muted)', maxWidth: 210, lineHeight: 1.4 }}>{student.note}</div>
            </div>
          ))}
        </div>
      </header>

      <div role="region" aria-label="Adaptive preview by question" tabIndex={0} style={{ overflowX: 'auto' }}>
        <table role="table" className="adaptive-preview-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'calc(12.5 * var(--mm-px))' }}>
          <thead role="rowgroup">
            <tr role="row" style={{ background: 'var(--mm-surface-sunken)', textAlign: 'left' }}>
              <th role="columnheader" style={{ padding: '9px 11px' }}>Question</th>
              <th role="columnheader" style={{ padding: '9px 11px' }}>Authored</th>
              {preview.students.map((student) => (
                <th role="columnheader" key={student.id} style={{ padding: '9px 11px' }}>{student.label}</th>
              ))}
              <th role="columnheader" style={{ padding: '9px 11px', position: 'relative' }}><span className="mm-visually-hidden">Details</span></th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {preview.rows.map((row) => {
              const tone = VARY_TONE[String(row.varies || row.ownVersion)];
              const expanded = openRow === row.questionId;
              return (
                // A real Fragment, because a bare <> cannot carry the key React
                // needs for a two-row group.
                <Fragment key={row.questionId}>
                  <tr role="row" style={{ borderTop: '1px solid var(--mm-border-soft)', background: row.varies ? 'var(--mm-surface)' : 'var(--mm-surface)' }}>
                    <td role="cell" style={{ padding: '9px 11px', maxWidth: 240 }}>
                      <div style={{ fontWeight: 800 }}>
                        Q{row.index + 1} · {row.activityRole}
                      </div>
                      <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', lineHeight: 1.4 }}>{row.example && 'For example: '}<MathText>{row.prompt || '—'}</MathText></div>
                      <span style={{ display: 'inline-block', marginTop: 4, padding: '2px 7px', borderRadius: 999, background: tone.bg, color: tone.fg, border: `1px solid ${tone.border}`, fontSize: 'calc(10 * var(--mm-px))', fontWeight: 900 }}>
                        {row.varies ? 'VARIES' : row.ownVersion ? 'DIFFERENT VERSIONS' : 'SAME FOR ALL'}
                      </span>
                    </td>
                    <td role="cell" data-label="Authored" style={{ padding: '9px 11px', color: 'var(--mm-text-muted)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                      DOK {row.assignedDok} · Band {row.assignedBand}
                      <div style={{ fontSize: 'calc(10.5 * var(--mm-px))', marginTop: 2 }}>{row.variationMode}</div>
                    </td>
                    {row.deliveries.map((delivery) => (
                      <td
                        role="cell"
                        key={delivery.studentId}
                        data-label={delivery.label}
                        style={{
                          padding: '9px 11px',
                          fontVariantNumeric: 'tabular-nums',
                          whiteSpace: 'nowrap',
                          fontWeight: delivery.adapted ? 900 : 400,
                          color: delivery.adapted ? 'var(--mm-accent-text)' : 'var(--mm-text)',
                        }}
                      >
                        DOK {delivery.dok} · Band {delivery.difficultyBand}
                      </td>
                    ))}
                    <td role="cell" style={{ padding: '9px 11px' }}>
                      <button
                        type="button"
                        onClick={() => setOpenRow(expanded ? null : row.questionId)}
                        aria-expanded={expanded}
                        aria-label={`${expanded ? 'Hide' : 'Why'}, question ${row.index + 1}`}
                        style={{ padding: '5px 9px', border: '1px solid var(--mm-border)', borderRadius: 7, background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 800, fontSize: 'calc(11.5 * var(--mm-px))', cursor: 'pointer' }}
                      >
                        {expanded ? 'Hide' : 'Why'}
                      </button>
                    </td>
                  </tr>
                  {expanded && (
                    <tr role="row" style={{ background: 'var(--mm-surface-sunken)' }}>
                      <td role="cell" colSpan={3 + preview.students.length} style={{ padding: '11px 13px' }}>
                        <div style={{ display: 'grid', gap: 7 }}>
                          {row.deliveries.map((delivery) => (
                            <div key={delivery.studentId} style={{ fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.5 }}>
                              <strong>{delivery.label}:</strong>{' '}
                              {/* The engine's own words, not a rewrite of them. */}
                              <span style={{ color: 'var(--mm-text-muted)' }}>{delivery.reason || 'Delivered exactly as authored.'}</span>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

import React, { useCallback, useId, useState } from 'react';
import useEscapeToDismiss from '../../ui/useEscapeToDismiss.js';
import {
  DEFAULT_MASTERY_COURSE_ID, MASTERY_STATUS_COLORS, MASTERY_STATUS_FILLS, getMasteryStrands, masteryCourseLabel,
} from '../../platform/mastery/strandConfig.js';
import { studentLabelForTeks } from '../../platform/path/skillLabels.js';
import { normalizeCoursePathPassProgress } from '../../platform/path/pathPassPresentation.js';
import WheelHatches from './WheelHatches.jsx';
import { wedgePaint, wheelSwatchStyle } from './wheelFills.js';

const polarToCartesian = (cx, cy, radius, angle) => ({
  x: cx + radius * Math.cos(angle),
  y: cy + radius * Math.sin(angle),
});

const describeArc = (cx, cy, innerRadius, outerRadius, startAngle, endAngle) => {
  const startOuter = polarToCartesian(cx, cy, outerRadius, startAngle);
  const endOuter = polarToCartesian(cx, cy, outerRadius, endAngle);
  const startInner = polarToCartesian(cx, cy, innerRadius, endAngle);
  const endInner = polarToCartesian(cx, cy, innerRadius, startAngle);
  const largeArcFlag = endAngle - startAngle <= Math.PI ? 0 : 1;
  return [
    `M ${startOuter.x} ${startOuter.y}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${endOuter.x} ${endOuter.y}`,
    `L ${startInner.x} ${startInner.y}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${endInner.x} ${endInner.y}`,
    'Z',
  ].join(' ');
};

const NOT_ENOUGH_EVIDENCE = 'Not Enough Evidence';

/*
 * A level on the wheel is its colour AND its fill (wheelFills.js, WCAG
 * 1.4.1): Mastered solid, Secure hatched rising, Developing hatched falling,
 * Needs Attention cross-hatched, Not Enough Evidence empty, as a contrast
 * theme draws them and as the colour key under the wheel shows them.
 */
export const levelOf = (status) => ({
  fill: MASTERY_STATUS_FILLS[status] || MASTERY_STATUS_FILLS[NOT_ENOUGH_EVIDENCE],
  colour: MASTERY_STATUS_COLORS[status] || MASTERY_STATUS_COLORS[NOT_ENOUGH_EVIDENCE],
});
const LEVELS = Object.keys(MASTERY_STATUS_COLORS).map(levelOf);

/*
 * A round done is a mark inside its wedge, on a plate of the card's colour:
 * a practice round's an empty ring, a Level 3 (stretch) round's a solid dot
 * (WCAG 1.4.1: they were a green and a purple dot, told apart by colour
 * alone). The wedge's edge takes the same colour, a theme token, so it reads
 * on the dark card too.
 */
export const ROUND_MARKS = Object.freeze({
  practice: Object.freeze({ shape: 'ring', colour: 'var(--mm-success-text)' }),
  stretch: Object.freeze({ shape: 'dot', colour: 'var(--mm-accent-text)' }),
});
const roundOf = (passCount) => (passCount >= 3 ? 'stretch' : 'practice');

// The red dot beside a skill: a retention check is recommended (the scheduler's
// concern, which an overdue check raises too). Its words are the skill card's
// (SkillDetailCardModal.jsx), in the skill's name here and in the colour key
// under the wheel (MyMathPathDashboard.jsx). Nothing writes a confirmed loss
// today (legacyMasteryAdapter.js only reads one); it draws the same dot and is
// named the same.
export const RETENTION_CHECK_RECOMMENDED = 'Retention check recommended';

// Room around the wheel for the topic ring and its numbers. The SVG scales to
// its container, so this only changes proportions, never the page width.
const RING_PADDING = 22;

export const MyMathPathWheel = ({
  masteryProfilesByTEKS = {},
  skillProgressByTEKS = {},
  onSelectTEKS,
  size = 380,
  // The wheel shows the course the student is enrolled in. Showing an Algebra
  // II student the Algebra I standards reports mastery of a course they are
  // not taking, which is worse than showing nothing.
  courseId = DEFAULT_MASTERY_COURSE_ID,
  // The list of topics and skill names under the wheel. Its accessible
  // alternative and its labels: forty-odd unlabelled wedges are otherwise a
  // picture a student has to hover one slice at a time to read.
  showLegend = true,
  teacherView = false,
}) => {
  const [focusedTeks, setFocusedTeks] = useState(null);
  // A hovered or focused skill's name and status replace "My Math Path" in the
  // hub: Escape puts it back, the pointer and focus staying where they are
  // (WCAG 1.4.13). It comes back when the pointer or focus reaches a skill.
  const clearFocusedTeks = useCallback(() => setFocusedTeks(null), []);
  useEscapeToDismiss(focusedTeks != null, clearFocusedTeks);
  const [openStrands, setOpenStrands] = useState({});
  const legendId = useId();
  // The wheel's own pattern ids: two wheels on a page never share one.
  const patternScope = `mm-wheel-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const center = size / 2;
  const outerRadius = size * 0.44;
  const innerRadius = size * 0.26;
  const courseLabel = masteryCourseLabel(courseId);
  const strands = getMasteryStrands(courseId);
  const entries = strands.flatMap((strand, strandIndex) => strand.codes.map((code) => ({
    code,
    strand,
    strandNumber: strandIndex + 1,
    profile: masteryProfilesByTEKS[code] || {
      mastery: { status: NOT_ENOUGH_EVIDENCE, estimate: null },
      signals: { retention: 'stable' },
    },
    passProgress: normalizeCoursePathPassProgress(skillProgressByTEKS[code] || {}),
  })));
  const anglePerSegment = entries.length ? (2 * Math.PI) / entries.length : 0;
  const gapAngle = 0.012;
  const activeProfile = focusedTeks ? masteryProfilesByTEKS[focusedTeks] : null;
  const activePass = focusedTeks ? normalizeCoursePathPassProgress(skillProgressByTEKS[focusedTeks] || {}) : null;
  // Wrapped so a long skill name does not run off the hub of the wheel.
  const focusedLabel = focusedTeks ? studentLabelForTeks(focusedTeks) : 'My Math Path';
  // ONE word per status for the wedge, its list row, the colour key and the
  // hub. The hub used to say "Not practised yet" for a skill whose wedge and
  // key say "Not Enough Evidence" (MP17, a verifier minor of push D).
  const profileStatus = (profile) => profile?.mastery?.status || NOT_ENOUGH_EVIDENCE;
  const statusOf = (entry) => profileStatus(entry.profile);

  // One numbered arc per topic, around the wedges it holds, so a wedge can be
  // read as "topic 3" and found again in the list below.
  let cursor = 0;
  const strandArcs = strands.map((strand, index) => {
    const first = cursor;
    cursor += strand.codes.length;
    const startAngle = first * anglePerSegment - Math.PI / 2 + 0.02;
    const endAngle = cursor * anglePerSegment - Math.PI / 2 - 0.02;
    const members = entries.slice(first, cursor);
    return {
      strand,
      number: index + 1,
      first,
      startAngle,
      endAngle: Math.max(endAngle, startAngle + 0.01),
      label: polarToCartesian(center, center, outerRadius + 25, (startAngle + endAngle) / 2),
      members,
      mastered: members.filter((entry) => statusOf(entry) === 'Mastered').length,
    };
  });
  const viewBox = `${-RING_PADDING} ${-RING_PADDING} ${size + 2 * RING_PADDING} ${size + 2 * RING_PADDING}`;

  return (
    <div style={{ width: '100%', maxWidth: `${size}px`, margin: '0 auto' }}>
      <div style={{ position: 'relative', width: '100%', aspectRatio: '1' }}>
        <svg
          width={size}
          height={size}
          viewBox={viewBox}
          role="group"
          aria-label={`Texas ${courseLabel} mastery wheel: ${entries.length} skills in ${strands.length} topics${showLegend ? ', listed by topic below the wheel' : ''}`}
          style={{ width: '100%', height: '100%', display: 'block', userSelect: 'none' }}
          // Drawn in the theme's colours under a contrast theme, each level by its
          // fill (MASTERY_STATUS_FILLS; src/theme/forcedColors.css).
          data-mm-drawing=""
        >
          <WheelHatches scope={patternScope} levels={LEVELS} />
          {strandArcs.map((arc) => (
            <g key={`ring-${arc.strand.id}`} aria-hidden="true">
              <path
                d={describeArc(center, center, outerRadius + 13, outerRadius + 17, arc.startAngle, arc.endAngle)}
                style={{ fill: arc.number % 2 ? 'var(--mm-text-muted)' : 'var(--mm-border-strong)' }}
                data-mm-plane-part="solid"
              />
              <circle cx={arc.label.x} cy={arc.label.y} r="9.5" style={{ fill: 'var(--mm-surface)', stroke: 'var(--mm-text-muted)' }} strokeWidth="1.5" data-mm-plane-part="open" />
              <text x={arc.label.x} y={arc.label.y + 4} textAnchor="middle" style={{ fontSize: '11px', fontWeight: 900, fill: 'var(--mm-text-strong)' }}>{arc.number}</text>
            </g>
          ))}
          {strandArcs.map((arc) => (
            <g key={arc.strand.id} role="group" aria-label={`Topic ${arc.number}: ${arc.strand.title}, ${arc.mastered} of ${arc.members.length} mastered`}>
              {arc.members.map((entry, offset) => {
                const index = arc.first + offset;
                const startAngle = index * anglePerSegment - Math.PI / 2 + gapAngle / 2;
                const endAngle = (index + 1) * anglePerSegment - Math.PI / 2 - gapAngle / 2;
                const status = statusOf(entry);
                const active = focusedTeks === entry.code;
                const retentionConcern = ['concern', 'confirmedLoss'].includes(entry.profile.signals?.retention);
                const passCount = entry.passProgress?.passesCompleted || 0;
                const badge = polarToCartesian(center, center, outerRadius + 7, (startAngle + endAngle) / 2);
                const passBadge = polarToCartesian(center, center, outerRadius - 9, (startAngle + endAngle) / 2);
                const round = passCount > 0 ? roundOf(passCount) : null;
                const passColor = round ? ROUND_MARKS[round].colour : null;
                const level = levelOf(status);
                // Its colour and its fill: hatched over the colour, or empty inside an edge.
                const look = wedgePaint({ scope: patternScope, fill: level.fill, colour: level.colour });
                // Under a contrast theme the wedge is filled as its level is (Highlight
                // while it is the one named in the hub), a round done is an empty ring
                // and a Level 3 round a solid dot, as the key says.
                return (
                  <g key={entry.code} role="button" tabIndex="0" aria-label={`${studentLabelForTeks(entry.code)} (topic ${entry.strandNumber}, ${entry.strand.title}): ${status}${passCount ? ` · Level ${Math.min(passCount, 3)} round done` : ''}${retentionConcern ? ` · ${RETENTION_CHECK_RECOMMENDED}` : ''}`} onClick={() => onSelectTEKS?.(entry.code)} onFocus={() => setFocusedTeks(entry.code)} onBlur={() => setFocusedTeks(null)} onMouseEnter={() => setFocusedTeks(entry.code)} onMouseLeave={() => setFocusedTeks(null)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelectTEKS?.(entry.code); } }} style={{ cursor: 'pointer' }}>
                    <path d={describeArc(center, center, innerRadius, active ? outerRadius + 5 : outerRadius, startAngle, endAngle)} fill={look.paint} opacity={active ? 1 : 0.9} style={{ stroke: passCount ? passColor : look.edge || 'var(--mm-surface)' }} strokeWidth={passCount ? 3 : 2} strokeDasharray={passCount ? undefined : look.dash || undefined} data-wheel-fill={level.fill} data-mm-plane-part={active ? 'held' : level.fill} />
                    {round && (
                      <g data-round-mark={ROUND_MARKS[round].shape}>
                        <circle cx={passBadge.x} cy={passBadge.y} r="6" style={{ fill: 'var(--mm-surface)' }} data-mm-plane-part="plate" />
                        {ROUND_MARKS[round].shape === 'dot'
                          ? <circle cx={passBadge.x} cy={passBadge.y} r="4.5" style={{ fill: passColor }} data-mm-plane-part="point" />
                          : <circle cx={passBadge.x} cy={passBadge.y} r="3.5" style={{ fill: 'var(--mm-surface)', stroke: passColor }} strokeWidth="2" data-mm-plane-part="open" />}
                      </g>
                    )}
                    {retentionConcern && <circle cx={badge.x} cy={badge.y} r="5" fill="#d93025" style={{ stroke: 'var(--mm-surface)' }} strokeWidth="2" data-mm-plane-part="point" />}
                  </g>
                );
              })}
            </g>
          ))}
          <circle cx={center} cy={center} r={innerRadius - 4} style={{ fill: 'var(--mm-surface)' }} data-mm-plane-part="plate" />
          {/* The name of the mathematics, not its catalogue number. The code is
              still the wheel's internal key and still what `onSelectTEKS` hands
              back — it is simply not what a student is asked to read. */}
          <text x={center} y={center - 6} textAnchor="middle" style={{ fontSize: '13px', fontWeight: 800, fill: 'var(--mm-text-strong)' }}>
            {focusedLabel}
          </text>
          <text x={center} y={center + 15} textAnchor="middle" style={{ fontSize: '12px', fill: 'var(--mm-text-muted)' }}>{focusedTeks ? profileStatus(activeProfile) : 'Choose a skill'}</text>
          {focusedTeks && activePass?.passesCompleted > 0 && (
            <text x={center} y={center + 32} textAnchor="middle" style={{ fontSize: '10.5px', fontWeight: 800, fill: activePass.passesCompleted >= 3 ? 'var(--mm-accent-text)' : 'var(--mm-success-text)' }}>
              Level {Math.min(activePass.passesCompleted, 3)} round done
            </text>
          )}
        </svg>
      </div>

      {showLegend && (
        <section aria-labelledby={`${legendId}-title`} data-wheel-legend style={{ marginTop: 14, textAlign: 'left' }}>
          <h3 id={`${legendId}-title`} style={{ margin: '0 0 8px', fontSize: 'calc(14 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-strong)' }}>
            {teacherView ? 'Topics on the wheel' : 'Topics on your wheel'}
          </h3>
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
            {strandArcs.map((arc) => {
              const open = Boolean(openStrands[arc.strand.id]);
              const listId = `${legendId}-topic-${arc.number}`;
              return (
                <li key={arc.strand.id} data-wheel-topic={arc.number} style={{ border: '1px solid var(--mm-border-soft)', borderRadius: 10, background: 'var(--mm-surface)' }}>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={listId}
                    onClick={() => setOpenStrands((current) => ({ ...current, [arc.strand.id]: !open }))}
                    style={{ width: '100%', minHeight: 48, display: 'flex', alignItems: 'center', gap: 10, padding: '7px 10px', border: 0, background: 'transparent', textAlign: 'left', cursor: 'pointer', color: 'var(--mm-text-strong)', font: 'inherit' }}
                  >
                    <span aria-hidden="true" style={{ flex: '0 0 auto', width: 24, height: 24, borderRadius: 999, display: 'inline-grid', placeItems: 'center', border: '1.5px solid var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900 }}>{arc.number}</span>
                    <span style={{ flex: '1 1 auto', minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: 'calc(13.5 * var(--mm-px))', fontWeight: 850, lineHeight: 1.3 }}>{arc.strand.title}</span>
                      <span style={{ display: 'block', fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)', fontWeight: 700 }}>
                        {arc.mastered} of {arc.members.length} mastered · {open ? 'Hide' : 'Show'} {arc.members.length === 1 ? 'skill' : `${arc.members.length} skills`}
                      </span>
                    </span>
                    <span aria-hidden="true" style={{ color: 'var(--mm-text-muted)' }}>{open ? '▴' : '▾'}</span>
                  </button>
                  {open && (
                    <ul id={listId} style={{ margin: 0, padding: '0 6px 6px', listStyle: 'none', display: 'grid', gap: 2 }}>
                      {arc.members.map((entry) => {
                        const status = statusOf(entry);
                        const level = levelOf(status);
                        return (
                          <li key={entry.code}>
                            <button
                              type="button"
                              onClick={() => onSelectTEKS?.(entry.code)}
                              onFocus={() => setFocusedTeks(entry.code)}
                              onBlur={() => setFocusedTeks(null)}
                              onMouseEnter={() => setFocusedTeks(entry.code)}
                              onMouseLeave={() => setFocusedTeks(null)}
                              style={{ width: '100%', minHeight: 44, display: 'flex', alignItems: 'center', gap: 9, padding: '6px 8px', border: 0, borderRadius: 8, background: focusedTeks === entry.code ? 'var(--mm-primary-soft)' : 'transparent', textAlign: 'left', cursor: 'pointer', font: 'inherit' }}
                            >
                              {/* The wedge's colour and fill (wheelFills.js); under a contrast theme, its fill alone (theme/forcedColors.css). */}
                              <span aria-hidden="true" data-mm-swatch={level.fill} style={{ flex: '0 0 auto', width: 'calc(12 * var(--mm-px))', height: 'calc(12 * var(--mm-px))', borderRadius: 999, ...wheelSwatchStyle(level) }} />
                              <span style={{ flex: '1 1 auto', minWidth: 0, fontSize: 'calc(13 * var(--mm-px))', fontWeight: 750, color: 'var(--mm-text-strong)', lineHeight: 1.35 }}>{studentLabelForTeks(entry.code)}</span>
                              <span style={{ flex: '0 0 auto', fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 750, color: 'var(--mm-text-muted)', textAlign: 'right' }}>{status}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
};

export default MyMathPathWheel;

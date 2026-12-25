import React, { useLayoutEffect, useRef, useState } from 'react';
import { axisTicks, dataDisplayTable, dataDisplayWords, stemAndLeafKey } from '../../../functions/shared/dataDisplay.mjs';

/*
 * THE DATA A QUESTION IS READ FROM, DRAWN: a dot plot, box plot, histogram,
 * bar graph, circle graph or stem-and-leaf plot, from `stimulus.display`
 * (functions/shared/dataDisplay.mjs, which has already refused a display that
 * cannot be read).
 *
 * Drawn at the size it has on the screen, never scaled down, so a number on an
 * axis is as large on a phone as on a Chromebook, and grows with the student's
 * text size. One color, and every mark is a shape with an outline, so nothing
 * is told by color. No value is printed beside a mark: reading it from the
 * axis is the task. A circle graph has no axis, so each part has its number. A screen reader gets the same numbers as a table. Under a
 * contrast theme each part is drawn in the theme's colors (data-mm-drawing).
 */
const HIDDEN = { position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 };
const WIDEST = 620;

/** The width there is to draw in, and one text pixel at the student's text size. */
const useRoom = () => {
  const ref = useRef(null);
  const [room, setRoom] = useState({ width: 560, unit: 1 });
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    const measure = () => {
      const width = Math.min(WIDEST, box.clientWidth);
      const unit = Math.min(1.8, Math.max(1, (box.firstElementChild?.offsetWidth || 100) / 100));
      if (width > 0) setRoom((now) => (now.width === width && now.unit === unit ? now : { width, unit }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    // The student may change the text size while the question is open.
    if (box.firstElementChild) observer.observe(box.firstElementChild);
    return () => observer.disconnect();
  }, []);
  return [ref, room];
};

const INK = { color: 'var(--mm-text-strong)' };
const MARK = { color: 'var(--mm-primary-text)' };
const FAINT = { color: 'var(--mm-border-strong)' };

const Label = ({ x, y, size, anchor = 'middle', bold = false, children }) => (
  <text x={x} y={y} fontSize={size} textAnchor={anchor} fontWeight={bold ? 700 : 500} fill="currentColor">{children}</text>
);

/** The number line under a dot plot or box plot. Every step has a mark; a label is left out only where two would touch. */
const NumberAxis = ({ display, at, y, unit, left, right }) => {
  const ticks = axisTicks(display);
  const size = 13 * unit;
  const longest = Math.max(...ticks.map((tick) => String(tick).length)) * size * 0.6 + 6;
  const every = Math.max(1, Math.ceil(longest / (at(ticks[1]) - at(ticks[0]))));
  return (
    <g style={INK}>
      <line x1={left - 8} x2={right + 8} y1={y} y2={y} stroke="currentColor" strokeWidth="1.5" data-mm-plane-part="axis" />
      {ticks.map((tick, index) => (
        <g key={tick}>
          <line x1={at(tick)} x2={at(tick)} y1={y - 5} y2={y + 5} stroke="currentColor" strokeWidth="1.5" data-mm-plane-part="axis" />
          {index % every === 0 && <Label x={at(tick)} y={y + 6 + size} size={size}>{tick}</Label>}
        </g>
      ))}
      <Label x={(left + right) / 2} y={y + 12 + size * 2.2} size={size} bold>{display.axisLabel}</Label>
    </g>
  );
};

const lineUp = (display, { width, unit }) => {
  const left = 20 * unit;
  const right = width - 20 * unit;
  const at = (value) => left + ((value - display.min) / (display.max - display.min)) * (right - left);
  return { left, right, at };
};

function DotPlot({ display, room }) {
  const { unit } = room;
  const { left, right, at } = lineUp(display, room);
  const size = 13 * unit;
  const across = at(display.min + display.step) - at(display.min);
  const dot = Math.min(16 * unit, across * 0.78);
  const tall = Math.max(...display.groups.flatMap((group) => group.counts.map((entry) => entry.count)));
  const named = display.groups.length > 1;
  const row = (named ? size * 1.9 : 6) + tall * (dot + 2) + 14;
  const axis = 12 + size * 2.6;
  let y = 0;
  return {
    height: display.groups.length * (row + axis) + 4,
    marks: display.groups.map((group, index) => {
      const top = y;
      const base = top + row;
      y = base + axis;
      return (
        <g key={group.label || index}>
          {named && <g style={INK}><Label x={4} y={top + size * 1.2} size={size} anchor="start" bold>{group.label}</Label></g>}
          <g style={MARK}>
            {group.counts.flatMap((entry) => Array.from({ length: entry.count }, (_, dotIndex) => (
              <circle key={`${entry.value}-${dotIndex}`} data-mm-dot={entry.value} cx={at(entry.value)} cy={base - 9 - dot / 2 - dotIndex * (dot + 2)} r={dot / 2} fill="currentColor" data-mm-plane-part="point" />
            )))}
          </g>
          <NumberAxis display={display} at={at} y={base} unit={unit} left={left} right={right} />
        </g>
      );
    }),
  };
}

function BoxPlot({ display, room }) {
  const { unit } = room;
  const { left, right, at } = lineUp(display, room);
  const size = 13 * unit;
  const named = display.groups.length > 1;
  const box = 34 * unit;
  const row = (named ? size * 1.9 : 8) + box + 12;
  const base = display.groups.length * row + 8;
  return {
    height: base + 16 + size * 2.6,
    marks: (
      <>
        {/* Down to the number line, so a line of the box can be followed to its number. */}
        <g style={FAINT}>
          {axisTicks(display).map((tick) => <line key={tick} x1={at(tick)} x2={at(tick)} y1={named ? size * 1.7 : 2} y2={base} stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" opacity=".7" data-mm-plane-part="grid" />)}
        </g>
        {display.groups.map((group, index) => {
          const top = index * row + (named ? size * 1.9 : 8);
          const middle = top + box / 2;
          return (
            <g key={group.label || index}>
              {named && <g style={INK}><Label x={4} y={top - size * 0.55} size={size} anchor="start" bold>{group.label}</Label></g>}
              <g style={MARK} stroke="currentColor" strokeWidth="2" data-mm-box={group.label || 'box'}>
                <line x1={at(group.low)} x2={at(group.q1)} y1={middle} y2={middle} data-mm-plane-part="line" />
                <line x1={at(group.q3)} x2={at(group.high)} y1={middle} y2={middle} data-mm-plane-part="line" />
                <line x1={at(group.low)} x2={at(group.low)} y1={middle - box / 4} y2={middle + box / 4} data-mm-plane-part="line" />
                <line x1={at(group.high)} x2={at(group.high)} y1={middle - box / 4} y2={middle + box / 4} data-mm-plane-part="line" />
                <rect x={at(group.q1)} y={top} width={at(group.q3) - at(group.q1)} height={box} fill="currentColor" fillOpacity=".18" data-mm-plane-part="chip" />
                <line x1={at(group.median)} x2={at(group.median)} y1={top} y2={top + box} strokeWidth="4" data-mm-plane-part="line" />
              </g>
            </g>
          );
        })}
        <NumberAxis display={display} at={at} y={base} unit={unit} left={left} right={right} />
      </>
    ),
  };
}

/** A histogram's bars touch; a bar graph's stand apart. */
function Bars({ display, room }) {
  const { width, unit } = room;
  const touching = display.kind === 'histogram';
  const bars = touching
    ? display.bins.map((bin) => ({ name: bin.from === bin.to ? `${bin.from}` : `${bin.from}–${bin.to}`, value: bin.count }))
    : display.bars.map((bar) => ({ name: bar.label, value: bar.value }));
  const size = 13 * unit;
  const ticks = axisTicks({ min: 0, max: display.max, step: display.step });
  const mark = (tick) => (display.percent ? `${tick}%` : `${tick}`);
  const left = Math.max(...ticks.map((tick) => mark(tick).length)) * size * 0.75 + 12;
  const right = width - 6;
  const top = size * 2.2;
  const base = top + 200 * unit;
  const up = (value) => base - (value / display.max) * (base - top);
  const wide = (right - left) / bars.length;
  // Names too long for one line stand on two levels, every other one lower.
  const levels = Math.max(...bars.map((entry) => entry.name.length)) * size * 0.62 + 4 > wide ? 2 : 1;
  const bar = touching ? wide : Math.min(wide * 0.62, 72 * unit);
  return {
    height: base + 16 + size * (1.4 + 1.2 * levels),
    marks: (
      <>
        <g style={INK}><Label x={2} y={size} size={size} anchor="start" bold>{display.valueLabel}</Label></g>
        {ticks.map((tick) => (
          <g key={tick}>
            {tick > 0 && <g style={FAINT}><line x1={left} x2={right} y1={up(tick)} y2={up(tick)} stroke="currentColor" strokeWidth="1" opacity=".55" data-mm-plane-part="grid" /></g>}
            <g style={INK}><Label x={left - 7} y={up(tick) + size * 0.35} size={size} anchor="end">{mark(tick)}</Label></g>
          </g>
        ))}
        {bars.map((entry, index) => (
          <g key={entry.name}>
            <g style={MARK}>
              {entry.value > 0 && <rect data-mm-bar={entry.name} x={left + wide * index + (wide - bar) / 2} y={up(entry.value)} width={bar} height={base - up(entry.value)} fill="currentColor" fillOpacity=".32" stroke="currentColor" strokeWidth="2" data-mm-plane-part="chip" />}
            </g>
            <g style={INK}><Label x={left + wide * (index + 0.5)} y={base + 5 + size * (1 + 1.2 * (index % levels))} size={size}>{entry.name}</Label></g>
          </g>
        ))}
        <g style={INK}>
          <path d={`M ${left} ${top} V ${base} H ${right}`} fill="none" stroke="currentColor" strokeWidth="1.5" data-mm-plane-part="axis" />
          <Label x={(left + right) / 2} y={base + 11 + size * (1 + 1.2 * levels)} size={size} bold>{display.axisLabel}</Label>
        </g>
      </>
    ),
  };
}

/** Words on as many lines as they need to stay inside the width. */
const wrap = (words, most) => words.split(' ').reduce((lines, word) => {
  const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
  return lines.length && longer.length > most ? [...lines, word] : [...lines.slice(0, -1), longer];
}, []);

/**
 * Clockwise from the top, in the order written. Each part's name and number
 * stand just outside it. Where that leaves too little circle (a phone, or
 * large text), each part has a letter and the names are listed under it, so
 * the words are never smaller than the student asked for.
 */
export function CircleGraph({ display, room }) {
  const { width, unit } = room;
  const { sectors } = display;
  const total = sectors.reduce((sum, sector) => sum + sector.value, 0);
  const said = (sector) => (display.percent ? `${sector.value}%` : `${sector.value}`);
  const size = 14 * unit;
  const wide = 0.62;
  const gap = 8 * unit;
  const longest = Math.max(4, ...sectors.map((sector) => sector.label.length)) * size * wide;
  const beside = width / 2 - longest - gap - 4;
  const listed = beside < 70;
  const round = Math.min(105 * unit, listed ? width / 2 - 8 : beside);
  const most = Math.floor((width - 8) / (size * wide));
  const title = [...wrap(display.axisLabel, most).map((text) => ({ text, bold: true })), ...wrap(display.valueLabel, most).map((text) => ({ text }))];
  const under = size * 1.3 * title.length;
  const middle = { x: width / 2, y: under + (listed ? size : gap + size * 2) + round };
  const at = (turn, far) => [middle.x + far * Math.sin(2 * Math.PI * turn), middle.y - far * Math.cos(2 * Math.PI * turn)];
  let turned = 0;
  const parts = sectors.map((sector, index) => {
    const from = turned;
    turned += sector.value / total;
    const half = (from + turned) / 2;
    const [aside, up] = [Math.sin(2 * Math.PI * half), Math.cos(2 * Math.PI * half)];
    const [x, y] = at(half, listed ? round * 0.68 : round + gap);
    return { sector, letter: 'ABCDE'[index], start: at(from, round), end: at(turned, round), large: turned - from > 0.5 ? 1 : 0, x, y: listed ? y + size * 0.35 : y - up * size * 0.9, anchor: listed || Math.abs(aside) < 0.2 ? 'middle' : aside > 0 ? 'start' : 'end' };
  });
  let rows = 0;
  const list = parts.map(({ sector, letter }) => wrap(`${letter}: ${sector.label}, ${said(sector)}`, most).map((text) => {
    rows += 1;
    return { text, row: rows - 1 };
  }));
  const listLeft = Math.max(4, (width - Math.max(...list.flat().map(({ text }) => text.length)) * size * wide) / 2);
  const foot = middle.y + round + (listed ? size * 0.6 : gap + size * 2.2);
  return {
    height: foot + (listed ? size * (1.5 * rows + 0.4) : 0),
    marks: (
      <>
        <g style={INK}>
          {title.map(({ text, bold }, index) => <Label key={index} x={middle.x} y={size * (1 + 1.3 * index)} size={size} bold={bold}>{text}</Label>)}
        </g>
        {parts.map((part, index) => (
          <g key={part.sector.label} data-mm-sector={part.sector.label}>
            <g style={MARK}>
              <path d={`M ${middle.x} ${middle.y} L ${part.start.join(' ')} A ${round} ${round} 0 ${part.large} 1 ${part.end.join(' ')} Z`} fill="currentColor" fillOpacity=".18" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" data-mm-plane-part="chip" />
            </g>
            <g style={INK}>
              {listed ? (
                <>
                  <Label x={part.x} y={part.y} size={size} bold>{part.letter}</Label>
                  {list[index].map(({ text, row }) => <Label key={row} x={listLeft} y={foot + size * (1 + 1.5 * row)} size={size} anchor="start">{text}</Label>)}
                </>
              ) : (
                <>
                  <Label x={part.x} y={part.y - size * 0.2} size={size} anchor={part.anchor}>{part.sector.label}</Label>
                  <Label x={part.x} y={part.y + size * 0.95} size={size} anchor={part.anchor} bold>{said(part.sector)}</Label>
                </>
              )}
            </g>
          </g>
        ))}
      </>
    ),
  };
}

const PLOTS = { dotPlot: DotPlot, boxPlot: BoxPlot, histogram: Bars, barGraph: Bars, circleGraph: CircleGraph };

function StemAndLeaf({ display }) {
  const cell = { padding: '3px 12px', fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-text-strong)', fontVariantNumeric: 'tabular-nums' };
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 8 }}>
      <table style={{ borderCollapse: 'collapse' }}>
        <caption style={{ ...cell, fontWeight: 700, fontSize: 'calc(13 * var(--mm-px))' }}>{display.axisLabel}</caption>
        <thead><tr>
          <th scope="col" style={{ ...cell, textAlign: 'right', borderBottom: '2px solid var(--mm-text-strong)', borderRight: '2px solid var(--mm-text-strong)' }}>Stem</th>
          <th scope="col" style={{ ...cell, textAlign: 'left', borderBottom: '2px solid var(--mm-text-strong)' }}>Leaves</th>
        </tr></thead>
        <tbody>{display.rows.map((row) => (
          <tr key={row.stem}>
            <th scope="row" style={{ ...cell, fontWeight: 700, textAlign: 'right', borderRight: '2px solid var(--mm-text-strong)' }}>{row.stem}</th>
            <td style={{ ...cell, textAlign: 'left', wordSpacing: '.45em' }}>{row.leaves.join(' ')}</td>
          </tr>
        ))}</tbody>
      </table>
      <p style={{ margin: 0, fontSize: 'calc(14 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>Key: {stemAndLeafKey(display)}</p>
    </div>
  );
}

export default function DataDisplay({ display }) {
  const [ref, room] = useRoom();
  if (display.kind === 'stemAndLeaf') return <StemAndLeaf display={display} />;
  const { height, marks } = PLOTS[display.kind]({ display, room });
  const table = dataDisplayTable(display);
  return (
    <figure aria-label={dataDisplayWords(display)} style={{ margin: 0 }}>
      <div ref={ref} style={{ display: 'grid', justifyItems: 'center', minWidth: 0 }}>
        <span aria-hidden="true" style={{ width: 'calc(100 * var(--mm-px))', height: 0 }} />
        <svg width={room.width} height={height} viewBox={`0 0 ${room.width} ${height}`} aria-hidden="true" focusable="false" style={{ display: 'block', maxWidth: '100%', fontFamily: 'inherit' }} data-mm-drawing="">
          {marks}
        </svg>
      </div>
      <div style={{ position: 'relative' }}>
        <table style={HIDDEN}>
          <caption>{dataDisplayWords(display)}</caption>
          <thead><tr>{table.headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead>
          <tbody>{table.rows.map((row) => (
            <tr key={row[0]}>{row.map((cell, index) => (index === 0 ? <th key="name" scope="row">{cell}</th> : <td key={table.headers[index]}>{cell}</td>))}</tr>
          ))}</tbody>
        </table>
      </div>
    </figure>
  );
}

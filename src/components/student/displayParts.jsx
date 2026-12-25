import React from 'react';
import { axisTicks } from '../../../functions/shared/dataDisplay.mjs';

/* What every drawing of question material shares (DataDisplay.jsx, MathPicture.jsx). */
export const INK = { color: 'var(--mm-text-strong)' };
export const MARK = { color: 'var(--mm-primary-text)' };
export const FAINT = { color: 'var(--mm-border-strong)' };

export const Label = ({ x, y, size, anchor = 'middle', bold = false, children }) => (
  <text x={x} y={y} fontSize={size} textAnchor={anchor} fontWeight={bold ? 700 : 500} fill="currentColor">{children}</text>
);

/** Words on as many lines as they need to stay inside the width. */
export const wrap = (words, most) => words.split(' ').reduce((lines, word) => {
  const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
  return lines.length && longer.length > most ? [...lines, word] : [...lines.slice(0, -1), longer];
}, []);

const LETTER = 0.62;
const LINE = 1.25;
/** A title in the lines it takes: never cut off, and never smaller than the student's text size. */
export const titleLines = (words, across, size) => (words ? wrap(words, Math.max(1, Math.floor(across / (size * LETTER)))) : []);
/** How much taller a title makes the picture, past its first line. */
export const extraLines = (lines, size) => Math.max(0, lines.length - 1) * size * LINE;
export const Title = ({ lines, x, y, size, anchor }) => lines.map((line, index) => <Label key={index} x={x} y={y + index * size * LINE} size={size} anchor={anchor} bold>{line}</Label>);

/** The title under a number line, which runs the width of the picture. */
export const axisTitle = (display, { width, unit }) => titleLines(display.axisLabel, width - 6, 13 * unit);

/** The number line under a dot plot or box plot. Every step has a mark; a label is left out only where two would touch. */
export const NumberAxis = ({ display, at, y, unit, left, right }) => {
  const ticks = axisTicks(display);
  const last = ticks.length - 1;
  const size = 13 * unit;
  const longest = Math.max(...ticks.map((tick) => String(tick).length)) * size * 0.6 + 6;
  const every = Math.max(1, Math.ceil(longest / (at(ticks[1]) - at(ticks[0]))));
  return (
    <g style={INK}>
      <line x1={left - 8} x2={right + 8} y1={y} y2={y} stroke="currentColor" strokeWidth="1.5" data-mm-plane-part="axis" />
      {ticks.map((tick, index) => (
        <g key={tick}>
          <line x1={at(tick)} x2={at(tick)} y1={y - 5} y2={y + 5} stroke="currentColor" strokeWidth="1.5" data-mm-plane-part="axis" />
          {(display.endsOnly ? index === 0 || index === last : index % every === 0) && <Label x={at(tick)} y={y + 6 + size} size={size}>{tick}</Label>}
        </g>
      ))}
      <Title lines={axisTitle(display, { width: left + right, unit })} x={(left + right) / 2} y={y + 12 + size * 2.2} size={size} />
    </g>
  );
};

export const lineUp = (display, { width, unit }) => {
  const left = 20 * unit;
  const right = width - 20 * unit;
  const at = (value) => left + ((value - display.min) / (display.max - display.min)) * (right - left);
  return { left, right, at };
};

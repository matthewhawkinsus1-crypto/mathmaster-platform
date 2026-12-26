import React from 'react';
import { squareMark } from '../../../functions/shared/mathPicture.mjs';
import { INK, Label, MARK, NumberAxis, lineUp, wrap } from './displayParts.jsx';

/*
 * THE PICTURES THAT ARE NOT DATA (functions/shared/mathPicture.mjs): a set
 * diagram, a number line, a shaded grid, counting chips, and the squares on a
 * right triangle. DataDisplay.jsx gives each its width, text size, words and
 * table. As there: one color, drawn at the size it has on the screen, and
 * nothing told by color alone.
 */

/** Boxes inside boxes. Each set's name is at its top; each region has a letter in a circle. */
function SetDiagram({ display, room }) {
  const { unit } = room;
  const size = 14 * unit;
  const badge = 13 * unit;
  const gap = 10;
  const width = Math.min(room.width, 560 * unit);
  const offset = (room.width - width) / 2;
  const [apart] = display.beside || [];
  /** The room left beside a set's name and letter, in a box `w` wide. */
  const spare = (set, w) => w - badge * 2 - 30 - set.label.length * size * 0.62;
  // Side by side where both names fit; one under the other on a phone.
  const across = apart && spare(apart, width * 0.38 - gap - 2) >= 0;
  const title = wrap(display.axisLabel, Math.floor(width / (size * 0.62)));
  const top = size * (0.7 + 1.3 * title.length);
  const wide = across ? width * 0.62 : width - 2;
  const outsideIn = [...display.rings].reverse();
  // A name with no room beside its letter (a small phone, large text) takes two lines; it is never made smaller.
  const stacked = outsideIn.some((ring, index) => spare(ring, wide - index * gap * 2) < 0) || (apart && !across && spare(apart, wide) < 0);
  const strip = stacked ? size * 2.5 + 10 : badge * 2 + 14;
  const name = (set, x, y) => {
    const lines = stacked ? set.label.split(' ') : [set.label];
    return lines.map((line, index) => <Label key={line} x={x} y={y + size * (0.35 + 1.15 * (index - (lines.length - 1) / 2))} size={size} anchor="start" bold>{line}</Label>);
  };
  const tall = outsideIn.length * strip + (outsideIn.length - 1) * gap;
  const box = (set, x, y, w, h) => (
    <g key={set.label} data-mm-set={set.label}>
      <g style={MARK}><rect x={x} y={y} width={w} height={h} rx="10" fill="currentColor" fillOpacity=".08" stroke="currentColor" strokeWidth="2" data-mm-plane-part="chip" /></g>
      <g style={INK}>
        {name(set, x + 12, y + strip / 2)}
        <circle cx={x + w - badge - 10} cy={y + strip / 2} r={badge} fill="none" stroke="currentColor" strokeWidth="1.5" data-mm-plane-part="ring" />
        <Label x={x + w - badge - 10} y={y + strip / 2 + size * 0.35} size={size} bold>{set.region}</Label>
      </g>
    </g>
  );
  const under = top + tall + gap;
  return {
    height: (apart && !across ? under + strip : top + tall) + 4,
    marks: (
      <>
        <g style={INK}>{title.map((line, index) => <Label key={line} x={room.width / 2} y={size * (1.1 + 1.3 * index)} size={size} bold>{line}</Label>)}</g>
        {outsideIn.map((ring, index) => box(ring, offset + 1 + index * gap, top + index * strip, wide - index * gap * 2, tall - index * (strip + gap)))}
        {apart && (across
          ? box(apart, offset + wide + gap, top, width - wide - gap - 2, tall)
          : box(apart, offset + 1, under, wide, strip))}
      </>
    ),
  };
}

function NumberLine({ display, room }) {
  const { unit } = room;
  const { left, right, at } = lineUp(display, room);
  const size = 14 * unit;
  const named = display.points.some((point) => point.label);
  const base = (named ? size * 1.8 : 6) + 10 * unit;
  return {
    height: base + size * 2.2,
    marks: (
      <>
        <NumberAxis display={display} at={at} y={base} unit={unit} left={left} right={right} />
        {display.points.map((point) => (
          <g key={point.value}>
            <g style={MARK}><circle data-mm-point={point.label || ''} cx={at(point.value)} cy={base} r={6.5 * unit} fill="currentColor" data-mm-plane-part="point" /></g>
            {point.label && <g style={INK}><Label x={at(point.value)} y={base - 11 * unit} size={size} bold>{point.label}</Label></g>}
          </g>
        ))}
      </>
    ),
  };
}

/** Equal parts, shaded row by row from the top. A shaded part is filled in and stands clear of its edges, so it can be counted. */
function ShadedGrid({ display, room }) {
  const { across, down, shaded } = display;
  const strip = down === 1;
  const side = Math.min((room.width - 4) / across, strip ? 52 : 25);
  const tall = strip ? 52 : side;
  const left = (room.width - side * across) / 2;
  const parts = Array.from({ length: across * down }, (_, index) => ({ index, x: left + (index % across) * side, y: 2 + Math.floor(index / across) * tall }));
  return {
    height: tall * down + 4,
    marks: (
      <>
        <g style={MARK}>
          {parts.slice(0, shaded).map(({ index, x, y }) => <rect key={index} data-mm-shaded="" x={x + 2.5} y={y + 2.5} width={side - 5} height={tall - 5} fill="currentColor" data-mm-plane-part="point" />)}
        </g>
        <g style={INK}>
          {Array.from({ length: across + 1 }, (_, index) => <line key={`d${index}`} x1={left + index * side} x2={left + index * side} y1="2" y2={2 + tall * down} stroke="currentColor" strokeWidth={index % across ? 1 : 2} data-mm-plane-part="axis" />)}
          {Array.from({ length: down + 1 }, (_, index) => <line key={`a${index}`} x1={left} x2={left + across * side} y1={2 + index * tall} y2={2 + index * tall} stroke="currentColor" strokeWidth={index % down ? 1 : 2} data-mm-plane-part="axis" />)}
        </g>
      </>
    ),
  };
}

/** Plus chips in one row and minus chips in the row under it, so a pair stands one above the other. */
function Chips({ display, room }) {
  const { positive, negative } = display;
  const most = Math.max(positive, negative);
  const across = Math.min(room.width / 10, 46);
  const round = across * 0.4;
  const left = (room.width - most * across) / 2;
  const row = (many, y, sign) => Array.from({ length: many }, (_, index) => {
    const x = left + (index + 0.5) * across;
    const arm = round * 0.5;
    return (
      <g key={`${sign}${index}`} data-mm-chip={sign}>
        <circle cx={x} cy={y} r={round} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray={sign === '-' ? '4 3' : undefined} data-mm-plane-part="ring" />
        <path d={`M ${x - arm} ${y} H ${x + arm}${sign === '+' ? ` M ${x} ${y - arm} V ${y + arm}` : ''}`} fill="none" stroke="currentColor" strokeWidth="3" data-mm-plane-part="line" />
      </g>
    );
  });
  return {
    height: across * 2 + 4,
    marks: <><g style={MARK}>{row(positive, across / 2 + 2, '+')}</g><g style={INK}>{row(negative, across * 1.5 + 2, '-')}</g></>,
  };
}

/** Always the same 3 by 4 by 5 triangle, so nothing can be measured off it: the words under it say so. */
function SquaresOnTriangle({ display, room }) {
  const { unit } = room;
  const size = 15 * unit;
  const one = Math.min((room.width - 8) / 11, 22 * unit);
  const left = (room.width - one * 11) / 2;
  // The right angle, 4 in from the left and 7 down. Up is 4, across is 3.
  const at = (x, y) => [left + (4 + x) * one, 2 + (7 - y) * one];
  const SQUARES = {
    left: [[0, 0], [0, 4], [-4, 4], [-4, 0]],
    bottom: [[0, 0], [3, 0], [3, -3], [0, -3]],
    slanted: [[3, 0], [0, 4], [4, 7], [7, 3]],
  };
  const middle = (corners) => at(corners.reduce((sum, [x]) => sum + x, 0) / 4, corners.reduce((sum, [, y]) => sum + y, 0) / 4);
  const corner = 0.45;
  const path = (corners) => `${corners.map((point, index) => `${index ? 'L' : 'M'} ${at(...point).join(' ')}`).join(' ')} Z`;
  const beside = { left: [0.55, 1.6], bottom: [1.35, 0.35] };
  return {
    height: one * 10 + 6 + size * 1.5,
    marks: (
      <>
        <g style={MARK}>
          {Object.entries(SQUARES).map(([place, corners]) => <path key={place} d={path(corners)} data-mm-square={place} fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" data-mm-plane-part="chip" />)}
        </g>
        <g style={INK}>
          <path d={`${path([[0, 0], [3, 0], [0, 4]])} M ${at(0, corner).join(' ')} L ${at(corner, corner).join(' ')} L ${at(corner, 0).join(' ')}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" data-mm-plane-part="line" />
          {display.squares.map((entry) => { const [x, y] = middle(SQUARES[entry.place]); return <Label key={entry.place} x={x} y={y + size * 0.35} size={size} bold>{squareMark(entry)}</Label>; })}
          {(display.sides || []).map((entry) => { const [x, y] = at(...beside[entry.place]); return <Label key={entry.place} x={x} y={y} size={size} bold>{entry.label}</Label>; })}
          <Label x={room.width / 2} y={one * 10 + 4 + size * 1.1} size={13 * unit}>Not to scale</Label>
        </g>
      </>
    ),
  };
}

export const PICTURES = { setDiagram: SetDiagram, numberLine: NumberLine, shadedGrid: ShadedGrid, chips: Chips, squaresOnTriangle: SquaresOnTriangle };

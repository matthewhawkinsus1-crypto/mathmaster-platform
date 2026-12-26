/*
 * A DATA DISPLAY A QUESTION GIVES THE STUDENT TO READ (`stimulus.display`).
 *
 * Pure, and shared: the server asks `dataDisplayFault` before it issues a
 * question, the browser draws from the same numbers, and the words and the
 * table a screen reader gets are made here from those numbers too. So the
 * picture, its words and the check cannot disagree. It never works out an
 * answer (a median, a total): it says what is drawn, nothing more.
 *
 *   dotPlot      { axisLabel, min, max, step, groups: [{ label, counts: [{ value, count }] }] }
 *   boxPlot      { axisLabel, min, max, step, groups: [{ label, low, q1, median, q3, high }] }
 *   histogram    { axisLabel, valueLabel, max, step, bins: [{ from, to, count }] }
 *   barGraph     { axisLabel, valueLabel, max, step, percent, bars: [{ label, value }] }
 *   circleGraph  { axisLabel, valueLabel, percent, sectors: [{ label, value }] }
 *   stemAndLeaf  { axisLabel, rows: [{ stem, leaves: [n] }] }
 *
 * The other pictures (a set diagram, a number line, a grid) are in
 * mathPicture.mjs, and are checked and told through the same three functions.
 */
import { PICTURE_KINDS, pictureFault, pictureTable, pictureWords } from './mathPicture.mjs';

export const DATA_DISPLAY_KINDS = Object.freeze(['dotPlot', 'boxPlot', 'histogram', 'barGraph', 'circleGraph', 'stemAndLeaf']);

export const DATA_DISPLAY_NAMES = Object.freeze({
  dotPlot: 'Dot plot', boxPlot: 'Box plot', histogram: 'Histogram', barGraph: 'Bar graph', circleGraph: 'Circle graph', stemAndLeaf: 'Stem-and-leaf plot',
});

// What still reads on a 390-pixel phone, and is countable by eye.
const MOST = Object.freeze({ ticks: 13, dots: 12, groups: 2, bars: 6, rows: 8, leaves: 12, steps: 13, sectors: 5, sectorLabel: 10 });

const list = (value) => (Array.isArray(value) ? value : []);
const words = (value) => typeof value === 'string' && value.trim() !== '' && !value.includes('{{');
const finite = (value) => typeof value === 'number' && Number.isFinite(value);
const whole = (value) => Number.isInteger(value) && value >= 0;
const onStep = (value, start, step) => Math.abs((value - start) / step - Math.round((value - start) / step)) < 1e-9;

/** The numbers printed along an axis, first to last. */
export const axisTicks = ({ min = 0, max, step }) => (
  Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => Number((min + index * step).toFixed(6)))
);

const axisFault = (min, max, step, most) => {
  if (![min, max, step].every(finite) || step <= 0 || max <= min) return 'axis';
  if (!onStep(max, min, step)) return 'axis_does_not_end_on_a_step';
  return (max - min) / step + 1 > most ? 'axis_too_crowded' : null;
};

const groupFault = (groups) => {
  if (groups.length < 1 || groups.length > MOST.groups) return 'groups';
  if (groups.length > 1 && (!groups.every((group) => words(group?.label)) || new Set(groups.map((group) => group.label)).size < groups.length)) return 'group_labels';
  return null;
};

const FAULTS = {
  dotPlot: (display) => {
    const groups = list(display.groups);
    const fault = axisFault(display.min, display.max, display.step, MOST.ticks) || groupFault(groups);
    if (fault) return fault;
    for (const group of groups) {
      const counts = list(group.counts);
      if (!counts.length || !counts.every((entry) => finite(entry?.value) && whole(entry?.count))) return 'counts';
      if (counts.some((entry) => entry.value < display.min || entry.value > display.max || !onStep(entry.value, display.min, display.step))) return 'value_off_the_axis';
      if (new Set(counts.map((entry) => entry.value)).size < counts.length) return 'value_twice';
      if (counts.some((entry) => entry.count > MOST.dots) || !counts.some((entry) => entry.count > 0)) return 'dots';
    }
    return null;
  },
  boxPlot: (display) => {
    const groups = list(display.groups);
    const fault = axisFault(display.min, display.max, display.step, MOST.ticks) || groupFault(groups);
    if (fault) return fault;
    for (const { low, q1, median, q3, high } of groups) {
      const five = [low, q1, median, q3, high];
      if (!five.every(finite)) return 'five_numbers';
      if (five.some((value, index) => index > 0 && value < five[index - 1]) || low === high) return 'five_numbers_out_of_order';
      if (low < display.min || high > display.max) return 'value_off_the_axis';
      // Each of the five is read from the axis, so each is on a mark or halfway between two.
      if (five.some((value) => !onStep(value, display.min, display.step / 2))) return 'value_cannot_be_read';
    }
    return null;
  },
  histogram: (display) => {
    const bins = list(display.bins);
    const fault = axisFault(0, display.max, display.step, MOST.steps);
    if (fault) return fault;
    if (bins.length < 2 || bins.length > MOST.bars || !bins.every((bin) => finite(bin?.from) && finite(bin?.to) && bin.to >= bin.from && whole(bin?.count))) return 'bins';
    if (bins.some((bin, index) => index > 0 && (bin.from <= bins[index - 1].to || bin.to - bin.from !== bins[0].to - bins[0].from))) return 'bins_uneven_or_overlapping';
    if (bins.some((bin, index) => index > 0 && bin.from - bins[index - 1].from !== bins[1].from - bins[0].from)) return 'bins_with_a_gap';
    if (bins.some((bin) => bin.count > display.max)) return 'value_off_the_axis';
    return bins.some((bin) => !onStep(bin.count, 0, display.step / 2)) ? 'value_cannot_be_read' : null;
  },
  barGraph: (display) => {
    const bars = list(display.bars);
    const fault = axisFault(0, display.max, display.step, MOST.steps);
    if (fault) return fault;
    if (bars.length < 2 || bars.length > MOST.bars || !bars.every((bar) => words(bar?.label) && finite(bar?.value) && bar.value >= 0)) return 'bars';
    if (new Set(bars.map((bar) => bar.label)).size < bars.length || Math.max(...bars.map((bar) => bar.label.length)) * bars.length > 40) return 'bar_labels';
    if (bars.some((bar) => bar.value > display.max)) return 'value_off_the_axis';
    if (bars.some((bar) => !onStep(bar.value, 0, display.step / 2))) return 'value_cannot_be_read';
    return display.percent === true && Math.abs(bars.reduce((sum, bar) => sum + bar.value, 0) - 100) > 1e-9 ? 'percents_not_100' : null;
  },
  // No axis to read, so the number of each part is printed. A part under a tenth is too thin to name beside.
  circleGraph: (display) => {
    const sectors = list(display.sectors);
    if (sectors.length < 2 || sectors.length > MOST.sectors || !sectors.every((sector) => words(sector?.label) && whole(sector?.value))) return 'sectors';
    if (new Set(sectors.map((sector) => sector.label)).size < sectors.length || sectors.some((sector) => sector.label.length > MOST.sectorLabel)) return 'sector_labels';
    const total = sectors.reduce((sum, sector) => sum + sector.value, 0);
    if (display.percent === true && total !== 100) return 'percents_not_100';
    return total === 0 || sectors.some((sector) => sector.value * 10 < total) ? 'sector_too_thin' : null;
  },
  stemAndLeaf: (display) => {
    const rows = list(display.rows);
    if (rows.length < 2 || rows.length > MOST.rows || !rows.every((row) => whole(row?.stem) && Array.isArray(row?.leaves))) return 'rows';
    if (rows.some((row, index) => index > 0 && row.stem !== rows[index - 1].stem + 1)) return 'stem_missing';
    if (rows.some((row) => row.leaves.length > MOST.leaves || row.leaves.some((leaf, index) => !whole(leaf) || leaf > 9 || (index > 0 && leaf < row.leaves[index - 1])))) return 'leaves';
    return rows.some((row) => row.leaves.length) ? null : 'leaves';
  },
};

/** Why this display cannot be given to a student, in one word; null when it can. */
export const dataDisplayFault = (display) => {
  if (!display || typeof display !== 'object') return 'missing';
  if (PICTURE_KINDS.includes(display.kind)) return pictureFault(display);
  if (!DATA_DISPLAY_KINDS.includes(display.kind)) return 'kind';
  if (!words(display.axisLabel)) return 'axis_label';
  if (['histogram', 'barGraph', 'circleGraph'].includes(display.kind) && !words(display.valueLabel)) return 'value_label';
  return FAULTS[display.kind](display);
};

/** A display has its box to itself; other material goes in a panel beside it. */
export const displayStandsAlone = (stimulus) => !stimulus?.display
  || !['graph', 'table', 'orderedPairs', 'steps', 'expressions', 'items', 'panels'].some((key) => stimulus[key]);

/** Every stimulus that holds a display, its panels' too. */
export const stimuliWithDisplay = (stimulus, depth = 0) => {
  if (!stimulus || typeof stimulus !== 'object' || depth > 2) return [];
  return [
    ...(stimulus.display ? [stimulus] : []),
    ...list(stimulus.panels).flatMap((panel) => stimuliWithDisplay(panel, depth + 1)),
  ];
};

const binName = ({ from, to }) => (from === to ? `${from}` : `${from} to ${to}`);
const leafKey = (rows) => { const row = rows.find((entry) => entry.leaves.length); return { stem: row.stem, leaf: row.leaves[0], value: row.stem * 10 + row.leaves[0] }; };
/** The key a stem-and-leaf plot prints under itself. */
export const stemAndLeafKey = ({ rows }) => { const { stem, leaf, value } = leafKey(rows); return `${stem} | ${leaf} means ${value}`; };

/** What the picture is, in one or two sentences, for someone who cannot see it. */
export const dataDisplayWords = (display) => {
  if (PICTURE_KINDS.includes(display.kind)) return pictureWords(display);
  const name = DATA_DISPLAY_NAMES[display.kind];
  const groups = list(display.groups).map((group) => group.label).filter(Boolean);
  const of = groups.length > 1 ? ` for ${groups.join(' and ')}` : '';
  if (display.kind === 'histogram' || display.kind === 'barGraph') return `${name}. Across: ${display.axisLabel}. Up: ${display.valueLabel}, from 0 to ${display.max}.`;
  if (display.kind === 'circleGraph') return `${name}. ${display.axisLabel}. ${display.valueLabel} in each part.`;
  if (display.kind === 'stemAndLeaf') return `${name} of ${display.axisLabel}. Key: ${stemAndLeafKey(display)}.`;
  return `${name}${of}. ${display.axisLabel}, from ${display.min} to ${display.max}.`;
};

/** The same numbers as a table: { headers, rows }. The first cell of a row names the row. */
export const dataDisplayTable = (display) => {
  if (PICTURE_KINDS.includes(display.kind)) return pictureTable(display);
  const groups = list(display.groups);
  const label = (group) => group.label || display.axisLabel;
  switch (display.kind) {
    case 'dotPlot': {
      const at = (group, value) => group.counts.find((entry) => entry.value === value)?.count || 0;
      return {
        headers: [display.axisLabel, ...(groups.length > 1 ? groups.map((group) => `${group.label}, dots`) : ['Dots'])],
        rows: axisTicks(display).map((value) => [value, ...groups.map((group) => at(group, value))]),
      };
    }
    case 'boxPlot': return {
      headers: ['Group', 'Left whisker ends at', 'Box starts at', 'Line in the box', 'Box ends at', 'Right whisker ends at'],
      rows: groups.map((group) => [label(group), group.low, group.q1, group.median, group.q3, group.high]),
    };
    case 'histogram': return { headers: [display.axisLabel, display.valueLabel], rows: display.bins.map((bin) => [binName(bin), bin.count]) };
    case 'barGraph': return { headers: [display.axisLabel, display.valueLabel], rows: display.bars.map((bar) => [bar.label, display.percent ? `${bar.value}%` : bar.value]) };
    case 'circleGraph': return { headers: [display.axisLabel, display.valueLabel], rows: display.sectors.map((sector) => [sector.label, display.percent ? `${sector.value}%` : sector.value]) };
    default: return { headers: ['Stem', 'Leaves'], rows: display.rows.map((row) => [row.stem, row.leaves.join(' ') || 'none']) };
  }
};

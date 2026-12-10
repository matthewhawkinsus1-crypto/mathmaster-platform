/*
 * The accessibility sweep's findings, as a report a person reads (sweep.mjs).
 *
 *   node tests/browser/accessibility/report.mjs <findings.json> [report.md]      # write the report again
 *   node tests/browser/accessibility/report.mjs --compare <before.json> <after.json>
 *
 * TWO COUNTS, and why. The same broken button is seen up to four times: at two
 * sizes and in two themes. "Places" counts it once per screen (rule + element +
 * screen); "sightings" counts every time a run saw it. Places is the number to
 * fix; sightings is what a ratchet counts.
 *
 * A finding is one of three kinds:
 *   wcag      an axe WCAG 2.0 / 2.1 A or AA rule failed
 *   keyboard  the Tab walk found it (rules named mm-*)
 *   advice    an axe "best-practice" rule: not a WCAG failure
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describeRule, SEVERITY_ORDER, SEVERITY_WORDS } from './rules.mjs';

const audited = (findings) => findings.results.filter((result) => result.status === 'audited');

/** Every finding of every audited scene, flat: { kind, rule, label, screen, group, viewport, theme, target, html, summary, ... }. */
export const flatten = (findings) => audited(findings).flatMap((result) => {
  const rows = [];
  const add = (kind, entries) => {
    for (const entry of entries || []) {
      const described = describeRule(entry);
      for (const node of entry.nodes) {
        rows.push({
          kind, rule: entry.rule, help: entry.help, impact: entry.impact, ...described,
          label: result.label, screen: result.screen, group: result.group, core: result.core, viewport: result.viewport, theme: result.theme,
          target: node.target, html: node.html, summary: node.summary,
        });
      }
    }
  };
  add('wcag', result.violations);
  add('keyboard', result.keyboard?.findings);
  add('advice', result.advice);
  return rows;
});

const placeKey = (row) => `${row.rule}|${row.label}|${row.target}`;
const count = (rows) => ({ places: new Set(rows.map(placeKey)).size, sightings: rows.length });
const groupBy = (rows, keyOf) => {
  const map = new Map();
  for (const row of rows) { const key = keyOf(row); if (!map.has(key)) map.set(key, []); map.get(key).push(row); }
  return map;
};

/** The numbers the report and the documents quote. */
export const summarize = (findings) => {
  const rows = flatten(findings);
  const of = (kind) => rows.filter((row) => row.kind === kind);
  const scenes = new Set(findings.results.map((result) => result.label));
  const reached = new Set(audited(findings).map((result) => result.label));
  const notReached = findings.results.filter((result) => result.status !== 'audited');
  const failing = rows.filter((row) => row.kind !== 'advice');
  const cleanScenes = [...reached].filter((label) => !failing.some((row) => row.label === label));
  const byRule = (kind) => [...groupBy(of(kind), (row) => row.rule)].map(([rule, list]) => ({
    rule, ...count(list), severity: list[0].severity, criteria: list[0].criteria, visible: list[0].visible, fix: list[0].fix, help: list[0].help,
    screens: [...new Set(list.map((row) => row.label))],
    themes: [...new Set(list.map((row) => row.theme))].sort(),
    viewports: [...new Set(list.map((row) => row.viewport))].sort(),
    example: list[0],
  })).sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity) || b.places - a.places || a.rule.localeCompare(b.rule));
  return {
    scenes: scenes.size,
    scenesReached: reached.size,
    runs: audited(findings).length,
    notReached,
    cleanScenes,
    wcag: count(of('wcag')),
    keyboard: count(of('keyboard')),
    advice: count(of('advice')),
    bySeverity: Object.fromEntries(SEVERITY_ORDER.map((severity) => [severity, count(failing.filter((row) => row.severity === severity))])),
    rules: { wcag: byRule('wcag'), keyboard: byRule('keyboard'), advice: byRule('advice') },
    rows,
  };
};

const cell = (text) => String(text ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const code = (text) => `\`${String(text ?? '').replace(/`/g, "'")}\``;
const table = (head, lines) => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...lines.map((line) => `| ${line.map(cell).join(' | ')} |`)].join('\n');
const GROUP_WORDS = { student: 'Student', 'teacher-classic': 'Teacher (classic view)', 'teacher-new': 'Teacher (new view)' };

const ruleTable = (rules) => table(
  ['WCAG', 'Severity', 'Rule', 'Places', 'Sightings', 'Screens', 'Seen in', 'One example', 'Fix', 'Changes what is seen?'],
  rules.map((entry) => [
    entry.criteria.join(', '), SEVERITY_WORDS[entry.severity], code(entry.rule), entry.places, entry.sightings, entry.screens.length,
    `${entry.themes.join(' + ')}; ${entry.viewports.join(' + ')}`,
    `${entry.example.label}: ${code(entry.example.target)}${entry.example.html ? ` ${code(entry.example.html.slice(0, 140))}` : ''}`,
    entry.fix, entry.visible ? 'Yes' : 'No',
  ]),
);

export const renderReport = (findings) => {
  const summary = summarize(findings);
  const { meta } = findings;
  const out = [];
  out.push('# Accessibility sweep: findings');
  out.push('');
  out.push(`Run on ${meta.date} at commit \`${meta.commit || 'unknown'}\`${meta.sourceChangedSinceCommit ? ' (with uncommitted changes under src/)' : ''}, in ${meta.browser}, with axe-core ${meta.axeVersion} (${meta.wcagTags.join(', ')}).`);
  out.push(`Sizes: ${meta.viewports.map((viewport) => `${viewport.id} ${viewport.width}×${viewport.height}`).join(', ')}. Themes: ${meta.themes.join(', ')}. Tab walk: ${meta.keyboardWalk}. ${meta.minutes} minutes. Requests to anything but localhost refused: ${meta.blockedNonLocalRequests}.`);
  if (meta.partial) out.push(`\n**A partial run** (${JSON.stringify(meta.partial)}): its numbers are for the screens it ran only.`);
  out.push('');
  out.push('Synthetic users and data only. No screen reader was used: this is what a machine can read.');
  out.push('');
  out.push('## In short');
  out.push('');
  out.push(table(['', 'Number'], [
    ['Scenes (a screen in one state)', summary.scenes],
    ['Scenes reached and read', summary.scenesReached],
    ['Readings (scene × size × theme)', summary.runs],
    ['Scenes with no WCAG or keyboard finding', summary.cleanScenes.length],
    ['WCAG rule failures (axe): places / sightings', `${summary.wcag.places} / ${summary.wcag.sightings}`],
    ['Keyboard findings (Tab walk): places / sightings', `${summary.keyboard.places} / ${summary.keyboard.sightings}`],
    ['Advice (axe best practice, not WCAG): places / sightings', `${summary.advice.places} / ${summary.advice.sightings}`],
    ...SEVERITY_ORDER.map((severity) => [`${SEVERITY_WORDS[severity]} (WCAG + keyboard): places`, summary.bySeverity[severity].places]),
    ['Scene readings not reached', summary.notReached.length],
  ]));
  out.push('');
  out.push('"Places" counts a broken element once per screen. "Sightings" counts it at every size and theme it was seen in.');
  out.push('');

  out.push('## WCAG failures, by rule');
  out.push('');
  out.push(summary.rules.wcag.length ? ruleTable(summary.rules.wcag) : 'None.');
  out.push('');
  out.push('## Keyboard findings (the Tab walk), by rule');
  out.push('');
  out.push(summary.rules.keyboard.length ? ruleTable(summary.rules.keyboard) : (meta.keyboardWalk === 'not run' ? 'The Tab walk was not run.' : 'None.'));
  out.push('');
  const designed = new Map();
  for (const result of audited(findings)) for (const entry of result.byDesign || []) designed.set(`${result.label}|${entry.rule}`, { label: result.label, ...entry });
  if (designed.size) {
    out.push('## Reported by the Tab walk, and by design (not counted above)');
    out.push('');
    out.push([...designed.values()].map((entry) => `- ${entry.label}: ${code(entry.rule)}. ${entry.reason}`).join('\n'));
    out.push('');
  }
  out.push('## Advice (axe best practice; not WCAG failures)');
  out.push('');
  out.push(summary.rules.advice.length ? ruleTable(summary.rules.advice) : 'None.');
  out.push('');

  out.push('## By screen');
  out.push('');
  const byLabel = groupBy(summary.rows, (row) => row.label);
  const structureOf = new Map();
  for (const result of audited(findings)) if (!structureOf.has(result.label)) structureOf.set(result.label, result);
  for (const [groupId, words] of Object.entries(GROUP_WORDS)) {
    const labels = [...structureOf.values()].filter((result) => result.group === groupId).map((result) => result.label);
    if (!labels.length) continue;
    out.push(`### ${words}`);
    out.push('');
    out.push(table(['Screen', 'WCAG places', 'Keyboard places', 'Advice places', 'Rules'], labels.map((label) => {
      const rows = byLabel.get(label) || [];
      const places = (kind) => count(rows.filter((row) => row.kind === kind)).places;
      const rules = [...new Set(rows.filter((row) => row.kind !== 'advice').map((row) => row.rule))].sort();
      return [label, places('wcag'), places('keyboard'), places('advice'), rules.map(code).join(', ') || 'clean'];
    })));
    out.push('');
  }

  out.push('## Every WCAG and keyboard finding');
  out.push('');
  const failing = summary.rows.filter((row) => row.kind !== 'advice');
  if (!failing.length) out.push('None.');
  for (const [label, rows] of groupBy(failing, (row) => row.label)) {
    out.push(`### ${label}`);
    out.push('');
    for (const [, sightings] of groupBy(rows, placeKey)) {
      const row = sightings[0];
      const seen = [...new Set(sightings.map((entry) => `${entry.viewport}/${entry.theme}`))].sort().join(', ');
      out.push(`- ${code(row.rule)} (${row.criteria.join(', ')}; ${SEVERITY_WORDS[row.severity].toLowerCase()}): ${code(row.target)} — seen at ${seen}.${row.html ? ` ${code(row.html.slice(0, 200))}` : ''}${row.summary ? ` ${row.summary.slice(0, 220)}` : ''}`);
    }
    out.push('');
  }

  out.push('## What a script could read beyond the rules');
  out.push('');
  const first = [...structureOf.values()];
  // Language, title, landmarks and the first heading are asked of whole pages of the real app only: a dialog read
  // as itself, or one question mounted in a test page, has none of its own.
  const pages = first.filter((result) => result.wholePage);
  const pageIssue = (test) => pages.filter((result) => test(result.structure));
  const withIssue = (test) => first.filter((result) => test(result.structure));
  const listLabels = (list) => (list.length ? list.map((result) => result.label).join(', ') : 'none');
  const sum = (pick) => first.reduce((total, result) => total + pick(result.structure), 0);
  out.push(table(['Check', 'Result (first reading of each scene)'], [
    ['Whole pages of the app among the scenes (the next five rows are about these)', `${pages.length} of ${first.length}`],
    ['Page language set (`lang`)', `${pages.filter((result) => result.structure.lang).length} of ${pages.length}; missing on: ${listLabels(pageIssue((structure) => !structure.lang))}`],
    ['Page title names the screen', `${pages.filter((result) => / – MathMaster$/.test(result.structure.title || '')).length} of ${pages.length}; not so on: ${listLabels(pageIssue((structure) => !/ – MathMaster$/.test(structure.title || '')))}`],
    ['One main landmark', `${pages.filter((result) => result.structure.landmarks.main === 1).length} of ${pages.length}; none: ${listLabels(pageIssue((structure) => structure.landmarks.main === 0))}; more than one: ${listLabels(pageIssue((structure) => structure.landmarks.main > 1))}`],
    ['A level-1 heading (first reading, at the laptop size)', `${pages.filter((result) => result.structure.headings.h1 === 1).length} of ${pages.length} have exactly one; none: ${listLabels(pageIssue((structure) => structure.headings.h1 === 0))}; more than one: ${listLabels(pageIssue((structure) => structure.headings.h1 > 1))}`],
    ['A "skip to main content" link is the first control', `${pages.filter((result) => result.structure.skipLink).length} of ${pages.length}; not on: ${listLabels(pageIssue((structure) => !structure.skipLink))}`],
    ['Heading levels skipped (all scenes)', `${withIssue((structure) => structure.headings.skipped.length).length} of ${first.length} scenes skip a level`],
    ['Large graphics (graphs, diagrams, pictures)', `${sum((structure) => structure.graphics.large)} in all; without a name, a description or text inside: ${sum((structure) => structure.graphics.largeWithoutText.length)}`],
    ['Fields (math boxes, inputs, drop-downs)', `${sum((structure) => structure.fields.total)} in all, ${sum((structure) => structure.fields.mathFields)} of them math boxes; without a name: ${sum((structure) => structure.fields.unnamed.length)}`],
    ['Controls that show only an icon', `${sum((structure) => structure.iconButtons.total)} in all; without a name: ${sum((structure) => structure.iconButtons.unnamed.length)}`],
    ['Regions that announce changes (live regions, status, alert, timer)', `${first.filter((result) => result.structure.live.length).length} of ${first.length} scenes have at least one`],
    ['Timers on screen', `${sum((structure) => structure.timers.length)} (${listLabels(withIssue((structure) => structure.timers.length))})`],
    ['Dialogs open when read', `${sum((structure) => structure.dialogs.length)}; unnamed: ${sum((structure) => structure.dialogs.filter((dialog) => !dialog.name).length)}; modal and not holding focus: ${sum((structure) => structure.dialogs.filter((dialog) => dialog.modal && !dialog.holdsFocus).length)}`],
  ]));
  out.push('');
  const detail = (title, pick) => {
    const lines = first.flatMap((result) => pick(result.structure).map((entry) => `- ${result.label}: ${entry}`));
    if (!lines.length) return;
    out.push(`**${title}**`);
    out.push('');
    out.push(...lines.slice(0, 80));
    if (lines.length > 80) out.push(`- … and ${lines.length - 80} more (findings.json has all).`);
    out.push('');
  };
  detail('Large graphics with no text alternative', (structure) => structure.graphics.largeWithoutText);
  detail('Fields with no name', (structure) => structure.fields.unnamed);
  detail('Icon-only controls with no name', (structure) => structure.iconButtons.unnamed);
  detail('Heading levels skipped', (structure) => structure.headings.skipped);
  detail('Dialogs without a name, or modal and not holding focus', (structure) => structure.dialogs.filter((dialog) => !dialog.name || (dialog.modal && !dialog.holdsFocus)).map((dialog) => `${dialog.where} (${dialog.name ? `"${dialog.name}"` : 'unnamed'}${dialog.modal ? ', modal' : ''}${dialog.holdsFocus ? '' : ', focus outside'})`));

  out.push('## What axe could not decide ("needs review")');
  out.push('');
  const review = new Map();
  for (const result of audited(findings)) for (const entry of result.needsReview || []) {
    const row = review.get(entry.rule) || { rule: entry.rule, help: entry.help, nodes: 0, scenes: new Set() };
    row.nodes += entry.nodes;
    row.scenes.add(result.label);
    review.set(entry.rule, row);
  }
  out.push(review.size ? table(['Rule', 'What it is', 'Elements (all readings)', 'Scenes'], [...review.values()].sort((a, b) => b.nodes - a.nodes).map((row) => [code(row.rule), row.help, row.nodes, row.scenes.size])) : 'Nothing.');
  out.push('');
  out.push('These are not failures. Most are text over a gradient, an image or another layer, where axe cannot compute a contrast ratio. The certification\'s contrast review (`tests/browser/accessibilityContrastReview.mjs`) decides them for the screens it certifies.');
  out.push('');

  out.push('## Not reached in this run');
  out.push('');
  out.push(summary.notReached.length ? summary.notReached.map((result) => `- ${result.label} (${result.viewport}, ${result.theme}): ${result.reason}`).join('\n') : 'Every scene was reached at every size and theme.');
  out.push('');
  out.push('## Not covered by this sweep');
  out.push('');
  out.push(findings.notCovered.map((entry) => `- **${entry.what}.** ${entry.why}`).join('\n'));
  out.push('');
  return { text: `${out.join('\n')}\n`, summary };
};

export const writeReport = (findings, file) => {
  const { text, summary } = renderReport(findings);
  writeFileSync(file, text);
  return {
    ...summary,
    line: `${summary.scenesReached} of ${summary.scenes} scenes read (${summary.runs} readings). WCAG: ${summary.wcag.places} places (${summary.wcag.sightings} sightings). Keyboard: ${summary.keyboard.places} places (${summary.keyboard.sightings}). Advice: ${summary.advice.places} places. Not reached: ${summary.notReached.length} reading(s).`,
  };
};

/** Before and after, rule by rule: what a fix removed and what it did not. */
export const renderComparison = (before, after) => {
  const a = summarize(before);
  const b = summarize(after);
  const lines = ['# Accessibility sweep: before and after', ''];
  lines.push(`Before: ${before.meta.date} at \`${before.meta.commit}\`. After: ${after.meta.date} at \`${after.meta.commit}\`${after.meta.sourceChangedSinceCommit ? ' (with uncommitted changes under src/)' : ''}.`, '');
  lines.push(table(['', 'Before: places / sightings', 'After: places / sightings'], [
    ['Scenes read', `${a.scenesReached} of ${a.scenes}`, `${b.scenesReached} of ${b.scenes}`],
    ['WCAG (axe)', `${a.wcag.places} / ${a.wcag.sightings}`, `${b.wcag.places} / ${b.wcag.sightings}`],
    ['Keyboard (Tab walk)', `${a.keyboard.places} / ${a.keyboard.sightings}`, `${b.keyboard.places} / ${b.keyboard.sightings}`],
    ['Advice', `${a.advice.places} / ${a.advice.sightings}`, `${b.advice.places} / ${b.advice.sightings}`],
  ]), '');
  for (const kind of ['wcag', 'keyboard', 'advice']) {
    const rules = [...new Set([...a.rules[kind], ...b.rules[kind]].map((entry) => entry.rule))].sort();
    if (!rules.length) continue;
    lines.push(`## ${{ wcag: 'WCAG rules', keyboard: 'Keyboard rules', advice: 'Advice' }[kind]}`, '');
    lines.push(table(['Rule', 'Before (places)', 'After (places)', 'Change'], rules.map((rule) => {
      const was = a.rules[kind].find((entry) => entry.rule === rule)?.places || 0;
      const is = b.rules[kind].find((entry) => entry.rule === rule)?.places || 0;
      return [code(rule), was, is, is - was === 0 ? 'same' : (is < was ? `${is - was}` : `+${is - was}`)];
    })), '');
  }
  const keysOf = (summary) => new Set(summary.rows.filter((row) => row.kind !== 'advice').map(placeKey));
  const [was, is] = [keysOf(a), keysOf(b)];
  const appeared = [...is].filter((key) => !was.has(key));
  lines.push('## New in the second run (WCAG and keyboard)', '', appeared.length ? appeared.map((key) => `- ${code(key)}`).join('\n') : 'Nothing new.', '');
  return `${lines.join('\n')}\n`;
};

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
  if (args[0] === '--compare' && args[1] && args[2]) {
    process.stdout.write(renderComparison(read(args[1]), read(args[2])));
  } else if (args[0]) {
    const target = args[1] || path.join(path.dirname(args[0]), 'report.md');
    console.log(writeReport(read(args[0]), target).line);
  } else {
    console.error('usage: report.mjs <findings.json> [report.md]  |  report.mjs --compare <before.json> <after.json>');
    process.exit(1);
  }
}

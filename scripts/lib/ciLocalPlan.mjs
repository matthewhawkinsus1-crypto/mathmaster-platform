// What CI would run for a change, read off the workflow files: which jobs, each
// job's matrix expanded, each step's `if:` decided, and each step sorted into one
// of four kinds (scripts/run-ci-plan-locally.mjs prints and runs them).
//
//   run        a `run:` step that can be run on this machine, with its text and
//              its environment filled in;
//   setup      checkout and the setup action: this checkout is the checkout, and
//              `npm ci` (and Playwright, for a browser job) is the person's;
//   skip       a step that CI itself would skip on a pull request (a nightly-only
//              step), or that only keeps evidence (an artifact upload);
//   ci-only    a step that needs something only CI has: a secret or the run's
//              token, a deploy, or an expression this reader cannot fill in. It
//              is listed and never run: a gap in what is known never becomes a
//              step that quietly ran with a hole in it.
//
// Which workflows and which of their jobs a change reaches is not decided here:
// that is scripts/lib/ciAreas.mjs (`ciPlan`), which ci.yml itself asks.

import { parseYaml } from './ciLocalYaml.mjs';

/** A workflow job or step condition this reader cannot decide from what a local run knows. */
export class Unresolvable extends Error {}

/* --- expressions: `${{ ... }}` and the bare `if:` form --------------------------------- */

const TOKEN = /\s*(?:('(?:[^']|'')*')|(\d+(?:\.\d+)?)|(&&|\|\||==|!=|[()!,[\]])|([A-Za-z_][\w-]*(?:\.[A-Za-z_*][\w-]*|\[[^\]]*\])*))/y;

const tokenize = (text) => {
  const tokens = [];
  TOKEN.lastIndex = 0;
  let consumed = 0;
  for (;;) {
    if (/^\s*$/.test(text.slice(consumed))) return tokens;
    TOKEN.lastIndex = consumed;
    const match = TOKEN.exec(text);
    if (!match) throw new Unresolvable(`an expression this reader does not understand: ${text.trim().slice(0, 80)}`);
    consumed = TOKEN.lastIndex;
    if (match[1] !== undefined) tokens.push({ kind: 'string', value: match[1].slice(1, -1).replace(/''/g, "'") });
    else if (match[2] !== undefined) tokens.push({ kind: 'number', value: Number(match[2]) });
    else if (match[3] !== undefined) tokens.push({ kind: 'punct', value: match[3] });
    else tokens.push({ kind: 'name', value: match[4] });
  }
};

/** GitHub's truthiness: false, null, 0 and the empty string are false. */
export const truthy = (value) => !(value === false || value === null || value === undefined || value === 0 || value === '' || Number.isNaN(value));

const text = (value) => (value === null || value === undefined ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value));

/** The value at a dotted path of `context`, or Unresolvable when the context has no such name. */
const lookup = (path, context) => {
  const parts = path.replace(/\[\s*'([^']*)'\s*\]/g, '.$1').split('.');
  if (!Object.hasOwn(context, parts[0])) throw new Unresolvable(`${parts[0]} is not known to a local run (${path})`);
  let value = context[parts[0]];
  for (const part of parts.slice(1)) {
    if (value === null || typeof value !== 'object' || !Object.hasOwn(value, part)) throw new Unresolvable(`${path} is not known to a local run`);
    value = value[part];
  }
  return value;
};

const FUNCTIONS = {
  contains: ([haystack, needle]) => (Array.isArray(haystack)
    ? haystack.some((item) => text(item).toLowerCase() === text(needle).toLowerCase())
    : text(haystack).toLowerCase().includes(text(needle).toLowerCase())),
  startsWith: ([value, prefix]) => text(value).toLowerCase().startsWith(text(prefix).toLowerCase()),
  endsWith: ([value, suffix]) => text(value).toLowerCase().endsWith(text(suffix).toLowerCase()),
  format: ([pattern, ...values]) => text(pattern).replace(/\{(\d+)\}/g, (_, index) => text(values[Number(index)])),
  fromJSON: ([value]) => {
    try {
      return JSON.parse(text(value));
    } catch {
      throw new Unresolvable(`fromJSON of text that is not JSON: ${text(value).slice(0, 60)}`);
    }
  },
  toJSON: ([value]) => JSON.stringify(value),
};

/** The value of one expression (no `${{ }}` around it) in `context`. `status` answers success(), failure(), always(), cancelled(). */
export const evaluate = (source, context = {}, status = { failed: false }) => {
  const tokens = tokenize(source);
  let at = 0;
  const peek = () => tokens[at];
  const take = () => tokens[at++];
  const expect = (value) => {
    if (peek()?.value !== value || peek()?.kind !== 'punct') throw new Unresolvable(`an expression this reader does not understand: ${source.trim().slice(0, 80)}`);
    at += 1;
  };

  const or = () => {
    let value = and();
    while (peek()?.kind === 'punct' && peek().value === '||') {
      take();
      const right = and();
      value = truthy(value) ? value : right;
    }
    return value;
  };
  const and = () => {
    let value = equality();
    while (peek()?.kind === 'punct' && peek().value === '&&') {
      take();
      const right = equality();
      value = truthy(value) ? right : value;
    }
    return value;
  };
  const equality = () => {
    let value = unary();
    while (peek()?.kind === 'punct' && (peek().value === '==' || peek().value === '!=')) {
      const operator = take().value;
      const right = unary();
      const same = typeof value === 'string' || typeof right === 'string'
        ? text(value).toLowerCase() === text(right).toLowerCase()
        : (value ?? null) === (right ?? null);
      value = operator === '==' ? same : !same;
    }
    return value;
  };
  const unary = () => {
    if (peek()?.kind === 'punct' && peek().value === '!') {
      take();
      return !truthy(unary());
    }
    return primary();
  };
  const primary = () => {
    const token = take();
    if (!token) throw new Unresolvable(`an expression that ends early: ${source.trim().slice(0, 80)}`);
    if (token.kind === 'string' || token.kind === 'number') return token.value;
    if (token.kind === 'punct' && token.value === '(') {
      const value = or();
      expect(')');
      return value;
    }
    if (token.kind !== 'name') throw new Unresolvable(`an expression this reader does not understand: ${source.trim().slice(0, 80)}`);
    if (token.value === 'true') return true;
    if (token.value === 'false') return false;
    if (token.value === 'null') return null;
    if (peek()?.kind === 'punct' && peek().value === '(') {
      take();
      const args = [];
      while (!(peek()?.kind === 'punct' && peek().value === ')')) {
        if (!peek()) throw new Unresolvable(`a call that does not close: ${source.trim().slice(0, 80)}`);
        args.push(or());
        if (peek()?.kind === 'punct' && peek().value === ',') take();
      }
      take();
      if (token.value === 'success') return !status.failed;
      if (token.value === 'failure') return status.failed;
      if (token.value === 'always') return true;
      if (token.value === 'cancelled') return false;
      const fn = FUNCTIONS[token.value];
      if (!fn) throw new Unresolvable(`a function this reader does not know: ${token.value}()`);
      return fn(args);
    }
    return lookup(token.value, context);
  };

  const value = or();
  if (at < tokens.length) throw new Unresolvable(`an expression this reader does not understand: ${source.trim().slice(0, 80)}`);
  return value;
};

/** An `if:` value (`${{ ... }}` or a bare expression, or a boolean) decided in `context`. An absent `if:` is success(). */
export const decide = (condition, context, status = { failed: false }) => {
  if (condition === undefined || condition === null) return !status.failed;
  if (typeof condition === 'boolean') return condition;
  const source = String(condition).trim();
  const inner = source.match(/^\$\{\{([\s\S]*)\}\}$/);
  const value = evaluate(inner ? inner[1] : source, context, status);
  return truthy(value);
};

/** `value` with every `${{ expression }}` filled in; Unresolvable if any cannot be. */
export const interpolate = (value, context) => String(value).replace(/\$\{\{([\s\S]*?)\}\}/g, (_, expression) => text(evaluate(expression, context)));

/* --- matrices ----------------------------------------------------------------------------- */

/** The combinations of a job's `strategy.matrix`: each a map of its keys (a key's value may itself be a map). */
export const expandMatrix = (matrix, context) => {
  if (matrix === undefined || matrix === null) return [{}];
  const axes = Object.entries(matrix).filter(([key]) => key !== 'include' && key !== 'exclude');
  if (matrix.include || matrix.exclude) throw new Unresolvable('a matrix with include or exclude (this reader expands only plain axes)');
  let combos = [{}];
  for (const [key, raw] of axes) {
    const values = typeof raw === 'string' && /^\$\{\{[\s\S]*\}\}$/.test(raw.trim())
      ? evaluate(raw.trim().slice(3, -2), context)
      : raw;
    if (!Array.isArray(values)) throw new Unresolvable(`the matrix axis ${key} is not a list`);
    combos = combos.flatMap((combo) => values.map((value) => ({ ...combo, [key]: value })));
  }
  return combos;
};

/* --- what a step is ----------------------------------------------------------------------- */

const TOKEN_USE = /\b(?:secrets\.[A-Za-z_]+|github\.token|GITHUB_TOKEN|GH_TOKEN)\b/;
const DEPLOYS = /\b(?:firebase\s+deploy|release-firebase|deploy-[\w-]+\.sh|npm\s+run\s+deploy[\w:-]*|gcloud\s|gsutil\s|gh\s+(?:api|pr|run|workflow|release)\b)/;

export const classifyUses = (uses) => {
  const name = String(uses).split('@')[0];
  if (name === 'actions/checkout') return { kind: 'setup', reason: 'this checkout is the checkout' };
  if (name === './.github/actions/setup') return { kind: 'setup', reason: 'Node, `npm ci` and, for a browser job, Playwright: yours to have done' };
  if (/^actions\/(?:upload|download)-artifact$/.test(name) || /^actions\/cache/.test(name)) return { kind: 'skip', reason: `${name}: evidence and caches only` };
  return { kind: 'ci-only', reason: `the action ${name} only runs in CI` };
};

/* --- a workflow, read ---------------------------------------------------------------------- */

/** A workflow file's text as its jobs, with each step's own words. Nothing is decided yet. */
export const readWorkflow = (source, file = '') => {
  const doc = parseYaml(source);
  if (!doc || typeof doc !== 'object' || typeof doc.jobs !== 'object') throw new Unresolvable(`${file || 'a file'} has no jobs`);
  const callInputs = doc.on?.workflow_call?.inputs ?? {};
  const inputs = Object.fromEntries(Object.entries(callInputs).map(([name, spec]) => [name, spec?.default ?? '']));
  return {
    file,
    name: doc.name || file,
    env: doc.env || {},
    defaults: doc.defaults ?? null,
    inputs,
    jobs: Object.entries(doc.jobs).map(([id, job]) => ({
      id,
      name: job.name ?? id,
      if: job.if,
      needs: [job.needs].flat().filter(Boolean),
      env: job.env || {},
      defaults: job.defaults ?? null,
      timeoutMinutes: job['timeout-minutes'] ?? null,
      workflowCall: typeof job.uses === 'string' ? job.uses : null,
      matrix: job.strategy?.matrix,
      steps: (job.steps || []).map((step, index) => ({
        index: index + 1,
        id: step.id ?? null,
        name: step.name ?? null,
        if: step.if,
        uses: step.uses ?? null,
        run: typeof step.run === 'string' ? step.run : null,
        env: step.env || {},
        with: step.with || {},
        shell: step.shell ?? null,
        workingDirectory: step['working-directory'] ?? null,
        timeoutMinutes: step['timeout-minutes'] ?? null,
      })),
    })),
  };
};

/**
 * The jobs of a workflow as a local run would take them: those whose own `if:`
 * is true for a pull request, with `only` (the jobs ci.yml names, '' for all),
 * each job once per matrix combination, each step decided and sorted.
 *
 * `event` is the GitHub event name a local run stands for (a pull request);
 * `inputs` overrides the workflow's input defaults (`only` is the one CI sets).
 */
export const planWorkflow = (workflow, { event = 'pull_request', only = '' } = {}) => {
  const inputs = { ...workflow.inputs, only };
  const base = { github: { event_name: event }, inputs, env: workflow.env };
  const planned = [];
  workflow.jobs.forEach((job) => {
    if (job.workflowCall) return; // ci.yml's own calls: the plan (ciAreas.mjs) already decided them
    let combos;
    try {
      if (!decide(job.if, { ...base }, { failed: false })) return;
      if (workflow.defaults || job.defaults) throw new Unresolvable('a `defaults:` block (this reader runs every step from the repository root and does not read it)');
      combos = expandMatrix(job.matrix, base);
    } catch (error) {
      if (!(error instanceof Unresolvable)) throw error;
      planned.push({ workflow: workflow.file, job: job.id, name: job.name, matrix: null, steps: [], ciOnly: `the job cannot be planned here: ${error.message}` });
      return;
    }
    combos.forEach((combo) => {
      const context = { ...base, matrix: combo };
      let title = job.name;
      try { title = interpolate(job.name, context); } catch { /* keep the name as written */ }
      const status = { failed: false };
      const steps = job.steps.map((step) => planStep(step, job, workflow, context, status));
      planned.push({
        workflow: workflow.file,
        job: job.id,
        name: title,
        matrix: Object.keys(combo).length ? combo : null,
        timeoutMinutes: job.timeoutMinutes,
        steps,
      });
    });
  });
  return planned;
};

const planStep = (step, job, workflow, context, status) => {
  const label = step.name || (step.uses ? `uses ${step.uses}` : step.run ? step.run.split('\n')[0].trim().slice(0, 70) : `step ${step.index}`);
  const planned = { index: step.index, name: label, ifText: step.if === undefined ? null : String(step.if), afterFailure: false };
  // What the step's `if:` says before any failure (success() true) and after one (failure): a step that
  // still runs after a failure is one whose `if:` does not need success().
  try {
    planned.runs = decide(step.if, context, { failed: false });
    planned.runsAfterFailure = decide(step.if, context, { failed: true });
  } catch (error) {
    if (!(error instanceof Unresolvable)) throw error;
    return { ...planned, kind: 'ci-only', reason: `its condition needs CI's own context: ${error.message}` };
  }
  if (!planned.runs && !planned.runsAfterFailure) {
    return { ...planned, kind: 'skip', reason: `CI skips it on a pull request (if: ${String(step.if).replace(/\s+/g, ' ').slice(0, 90)})` };
  }
  if (step.workingDirectory) return { ...planned, kind: 'ci-only', reason: `it sets working-directory ${step.workingDirectory} (this reader runs every step from the repository root)` };
  if (step.uses) return { ...planned, ...classifyUses(step.uses) };
  if (step.run === null) return { ...planned, kind: 'skip', reason: 'it runs nothing' };

  const wording = `${step.run}\n${JSON.stringify(step.env)}\n${JSON.stringify(workflow.env)}\n${JSON.stringify(job.env)}`;
  if (TOKEN_USE.test(wording)) return { ...planned, kind: 'ci-only', reason: 'it uses a secret or the run\'s token' };
  if (DEPLOYS.test(step.run)) return { ...planned, kind: 'ci-only', reason: 'it deploys or writes to a project' };
  try {
    const env = {};
    Object.entries({ ...workflow.env, ...job.env, ...step.env }).forEach(([key, value]) => { env[key] = interpolate(value ?? '', context); });
    return {
      ...planned,
      kind: 'run',
      command: interpolate(step.run, context),
      env,
      shell: step.shell,
      timeoutMinutes: step.timeoutMinutes ?? job.timeoutMinutes ?? null,
    };
  } catch (error) {
    if (!(error instanceof Unresolvable)) throw error;
    return { ...planned, kind: 'ci-only', reason: `it needs CI's own context: ${error.message}` };
  }
};

/** The jobs CI runs for `fast`: the tools job (tests of the tools, audits, builds, lint) and the switch ledger. */
export const FAST_JOBS = Object.freeze([
  { workflow: 'full-platform-suite', job: 'audits-and-builds' },
  { workflow: 'full-platform-suite', job: 'switch-ledger' },
]);

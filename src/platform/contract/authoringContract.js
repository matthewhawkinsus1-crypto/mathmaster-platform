import { CORE_QUESTION_TYPES, SUPPORTED_QUESTION_TYPES } from '../../assignmentBlueprint.js';
import {
  DEFAULT_QUESTION_WEIGHT,
  MAX_QUESTION_WEIGHT,
  MIN_QUESTION_WEIGHT,
} from '../grading/questionWeights.js';
import { TOOL_CATALOG } from '../../tools/toolCatalog.js';
import { getToolCapabilities } from '../../tools/toolCapabilities.js';
import { ACTIVITY_POLICIES, ACTIVITY_ROLES } from '../policies/activityPolicies.js';
import { CALCULATOR_MODES } from '../policies/calculatorPolicy.js';
import { DOK_LEVELS, INSTRUCTIONAL_LEVELS } from '../../questionMetadata.js';
import { TEXAS_STANDARDS_BY_COURSE, TEXAS_MATH_ACTIVE_COURSES } from '../../texasStandards.js';
import { EXAM_DOMAIN_REGISTRY } from '../assessment/examDomainRegistry.js';
import { getSkillCrosswalk } from '../ccmr/assessmentCrosswalk.js';
import { QUESTION_TYPE_CATALOG, REPRESENTATIONS } from './questionTypeCatalog.js';
import { TYPES_THAT_RENDER_A_TABLE } from './semanticValidation.js';
import { AUTHORING_INTENT_V5_ACTIONS } from './authoringIntentV5.js';
import { ACTION_CARDS, AUTHORING_CARDS } from './authoringCards.js';
import { allRegisteredQuestionFamilies } from '../../../functions/shared/questionFamilyRegistry.mjs';
import { LIVE_CHALLENGE_SECTION, liveChallengeSectionLines } from './liveChallengeContract.js';
import { ANALYSIS_NOTATIONS, NOTATION_ANALYSIS_KINDS, POINT_FEATURES } from '../../analysisRequestCatalog.js';
import {
  ALIGNMENT_FRAMEWORK_IDS,
  ALIGNMENT_ROLES,
  ASSESSMENT_FRAMEWORKS,
  EVIDENCE_LEVELS,
  EVIDENCE_MODES,
} from './alignments.js';
import {
  HONORS_CHECKPOINT_MAX_QUESTIONS,
  HONORS_CHECK_LABELS,
  HONORS_DEPTH_AREAS,
  HONORS_DEPTH_REQUIRED,
  MODELING_TASK_TYPES,
} from '../rigor/courseRigor.js';

export const CONTRACT_SCHEMA_VERSION = 5;
export const CONTRACT_SCHEMA_NAME = 'MathMaster Assignment V5';

// The protected-field contract lives in one module so the prompt text, the
// importer and the validator cannot drift apart.
export { PLATFORM_OWNED_FIELDS, preservePlatformOwnedFields } from './platformOwnedFields.js';

// Fields a question may carry that the generator interprets. Kept here so the
// contract and the validator cannot drift.
const GENERATOR_FIELDS = Object.freeze([
  { field: 'generator.solutionRange', shape: '[min, max] integers', note: 'the range the intended answer is drawn from' },
  { field: 'generator.coefficientRange', shape: '[min, max] integers', note: 'coefficients on the variable; avoid ranges that can produce 0' },
  { field: 'generator.constantRange', shape: '[min, max] integers', note: 'constant terms' },
  { field: 'generator.variable', shape: 'string', note: 'defaults to "x"' },
  { field: 'generator.slopeRange', shape: '[min, max]', note: 'linear and graphing families' },
  { field: 'generator.interceptRange', shape: '[min, max]', note: 'linear and graphing families' },
  { field: 'generator.modifiedOneStep', shape: 'boolean', note: 'forces a one-step equation for modified content' },
  { field: 'generator.seedNote', shape: 'string', note: 'author note only; never affects generation' },
]);

const knobSummary = ([name, knob]) => {
  if (knob?.kind === 'choice') return `${name} (${knob.values.map((value) => JSON.stringify(value)).join(' | ')})`;
  if (knob?.kind === 'boolean') return `${name} (true | false)`;
  if (knob?.kind === 'range') return `${name} ([min, max] within [${knob.limits.join(', ')}])`;
  return name;
};

// The platform Question Families an assignment may reference, read from the
// live registry so the contract can never list one that does not exist. A
// strict version lists every constraint it accepts: anything else is refused.
const questionFamilyCatalogLines = () => allRegisteredQuestionFamilies()
  .filter((family) => family.scope !== 'assignment')
  .map((family) => {
    const line = `- \`${family.id}\` (v${family.version}) — ${String(family.skill?.label || family.skill?.objective || family.id).replace(/\.$/, '')}; tools: ${Object.keys(family.tools).join(', ')}`;
    return family.constraintPolicy === 'strict'
      ? `${line}; strict constraints: ${Object.entries(family.constraints || {}).map(knobSummary).join(', ')}`
      : line;
  });

const RESPONSE_TYPES = Object.freeze([
  { id: 'numeric', note: 'a single number' },
  { id: 'expression', note: 'an algebraic expression, graded by equivalence' },
  { id: 'equation', note: 'a full equation' },
  { id: 'orderedPair', note: '(x, y)' },
  { id: 'multiAnswer', note: 'several labelled parts in one question' },
  { id: 'selection', note: 'choose from supplied options' },
  { id: 'construction', note: 'plot points or build a graph' },
  { id: 'table', note: 'fill blanks in a table' },
]);

const line = (text = '') => text;
const bullet = (text) => `  - ${text}`;

const section = (title, lines) => [`## ${title}`, ...lines, ''].join('\n');

const toolSection = () => {
  const rows = Object.entries(TOOL_CATALOG).map(([toolId, definition]) => {
    const capabilities = getToolCapabilities(toolId) || {};
    const supports = Object.entries(capabilities)
      .filter(([, value]) => value === true)
      .map(([key]) => key.replace(/^supports/, ''))
      .join(', ');
    return bullet(`${toolId} — ${definition.label} · courses: ${(definition.courses || []).join(', ') || 'any'}${supports ? ` · supports: ${supports}` : ''}`);
  });
  rows.push('');
  rows.push(line('**Student-experience rules for registry tools:**'));
  rows.push(bullet('Always write a complete student-facing `prompt`. MathMaster shows the authored problem above the tool directions; do not rely on an internal mode name to explain the task.'));
  rows.push(bullet('For `sequenceExplorer` in `analyze` mode, the evidence shown before submission must stop before the requested target term: use `displayCount < targetN`. The runtime also enforces this so the answer cannot be printed in the table/graph by accident.'));
  rows.push(bullet('When students are learning sequences as discrete functions, prefer the semantic actions `buildSequenceTable` and `plotSequence` together with `analyzeSequence`, `writeRecursive`, `writeExplicit`, and/or `findSequenceTerm`. MathMaster keeps those actions in one integrated sequence workspace so students build the n → aₙ table, plot (n, aₙ), write the formulas, and use the same model instead of receiving separate disconnected questions.'));
  rows.push(bullet('For sequence compare and finite-sum tasks, do not deliberately reveal the requested comparison/final term unless the item is a worked example.'));
  rows.push(bullet('Use V5 `alignments` for standards. `masteryEvidenceKeys` is platform-owned and must not be authored by the AI.'));
  rows.push(bullet('For `representationMatch`, supply explicit `sets`; never depend on demo/default representations.'));
  return section('Interactive tool types', rows);
};

const teksSection = () => {
  const lines = [];
  TEXAS_MATH_ACTIVE_COURSES.forEach((course) => {
    const standards = TEXAS_STANDARDS_BY_COURSE[course.id] || [];
    if (!standards.length) return;
    lines.push(line(`### ${course.label || course.id} (courseId: ${course.id}) — ${standards.length} standards`));
    standards.forEach((standard) => {
      lines.push(bullet(`${standard.code}${standard.readiness === 'readiness' ? ' [readiness]' : ''} — ${standard.description}`));
    });
    lines.push('');
  });
  return section('Active TEKS codes', lines);
};

const examSection = () => {
  const lines = [];
  Object.entries(EXAM_DOMAIN_REGISTRY).forEach(([framework, domains]) => {
    lines.push(line(`### ${framework}`));
    domains.forEach((domain) => lines.push(bullet(`domainId "${domain.id}" — ${domain.title}`)));
    lines.push('');
  });
  return section('Exam frameworks and their domain ids', lines);
};

const ccmrCrosswalkSection = () => {
  const lines = [
    line('Use this table only when you are deliberately authoring an exam-style item.'),
    line('An omitted framework means do not claim that assessment for that TEKS. A partial'),
    line('mapping means the TEKS is broader than the assessment; keep the item inside the'),
    line('overlapping aspect instead of testing an excluded part.'),
    '',
  ];
  TEXAS_MATH_ACTIVE_COURSES.forEach((course) => {
    const standards = TEXAS_STANDARDS_BY_COURSE[course.id] || [];
    lines.push(line(`### ${course.label || course.id}`));
    standards.forEach((standard) => {
      const connections = Object.values(getSkillCrosswalk(standard.code).frameworks || {});
      if (!connections.length) return;
      const rendered = connections.map((entry) => (
        `${entry.framework}:${entry.domainId}${entry.coverage === 'partial' ? ' [partial]' : ''}`
      )).join('; ');
      lines.push(bullet(`${standard.code} — ${rendered}`));
      connections.filter((entry) => entry.coverage === 'partial' && entry.allowedAspects?.length).forEach((entry) => {
        lines.push(`  - ${entry.framework} overlap only: ${entry.allowedAspects.join('; ')}`);
      });
    });
    lines.push('');
  });
  return section('TEKS → CCMR exam-style authoring crosswalk', lines);
};

const compactCcmrCrosswalkSection = (courseId = null) => {
  const requestedCourse = ['algebra1', 'algebra2'].includes(String(courseId || '')) ? String(courseId) : null;
  const lines = [];
  TEXAS_MATH_ACTIVE_COURSES
    .filter((course) => ['algebra1', 'algebra2'].includes(course.id))
    .filter((course) => !requestedCourse || course.id === requestedCourse)
    .forEach((course) => {
      lines.push(`### ${course.label || course.id}`);
      (TEXAS_STANDARDS_BY_COURSE[course.id] || []).forEach((standard) => {
        const connections = Object.values(getSkillCrosswalk(standard.code).frameworks || {});
        if (!connections.length) return;
        const rendered = connections.map((entry) => `${entry.framework}:${entry.domainId}${entry.coverage === 'partial' ? ' [partial]' : ''}`).join('; ');
        lines.push(`- ${standard.code} — ${rendered}`);
        connections.filter((entry) => entry.coverage === 'partial' && entry.allowedAspects?.length).forEach((entry) => {
          lines.push(`  - ${entry.framework} overlap only: ${entry.allowedAspects.join('; ')}`);
        });
      });
      lines.push('');
    });
  return lines.join('\n');
};

const activityRoleSection = () => section('Activity roles', Object.values(ACTIVITY_ROLES).map((role) => {
  const policy = ACTIVITY_POLICIES[role] || {};
  return bullet(`"${role}" — ${policy.name || role}. ${policy.attempts ? `${policy.attempts} ${policy.attempts === 1 ? 'attempt' : 'attempts'}.` : ''} Feedback: ${policy.feedback || 'platform default'}.`);
}).concat([
  '',
  line('Set the role per question as `"activityRole": "classwork"`. MathMaster owns the'),
  line('attempts, hint and feedback policy attached to each role — do not restate them.'),
]));


// The catalogue is what stops the contract from listing type names without
// teaching how to build one. Every entry renders as a recipe: what it is for,
// when to reach for it, when not to, what it needs, and a working example.
const typeRecipeSection = () => {
  const lines = [
    line('Each type below is a different student experience, not a different label on a'),
    line('text box. Read "Do not use when" as carefully as "Use when" — most authoring'),
    line('mistakes are a type used for something it does not render.'),
    '',
  ];

  Object.entries(QUESTION_TYPE_CATALOG).forEach(([type, entry]) => {
    lines.push(line(`### \`${type}\` — ${entry.label}`));
    lines.push(line(`**Purpose.** ${entry.purpose}`));
    lines.push(line(`**Student sees.** ${entry.representation}`));
    if (entry.useWhen?.length) {
      lines.push(line('**Use when:**'));
      entry.useWhen.forEach((useCase) => lines.push(bullet(useCase)));
    }
    if (entry.studentAction) {
      // Answers the question the catalogue used to leave out: not "what
      // representation is this" but "what does the student physically do".
      lines.push(line(`**The student:** ${entry.studentAction}`));
    }
    if (entry.doNotUseWhen?.length) {
      lines.push(line('**Do not use when:**'));
      entry.doNotUseWhen.forEach((useCase) => lines.push(bullet(useCase)));
    }
    const required = (entry.required || []).map((requirement) => requirement.path);
    lines.push(line(`**Required fields:** ${required.length ? required.map((field) => `\`${field}\``).join(', ') : '`type`, `prompt`'}`));
    if (entry.optional?.length) {
      lines.push(line(`**Optional fields:** ${entry.optional.map((field) => `\`${field}\``).join(', ')}`));
    }
    // Type-specific warnings, emitted before the example so the reader meets
    // the trap before they meet the pattern they will copy.
    if (entry.notes?.length) {
      lines.push(line('**Watch out:**'));
      entry.notes.forEach((note) => lines.push(bullet(note)));
    }
    lines.push(line('**Example:**'));
    lines.push('```json');
    lines.push(JSON.stringify(entry.example, null, 2));
    lines.push('```');
    // A second example only where one exists, for the case the first cannot
    // show — the unbounded ray/union that the interval type keeps getting wrong.
    if (entry.unboundedExample) {
      lines.push(line('**Example — rays and unions (unbounded ends are `null`):**'));
      lines.push('```json');
      lines.push(JSON.stringify(entry.unboundedExample, null, 2));
      lines.push('```');
    }
    lines.push('');
  });

  return section('How to build each question type', lines);
};


const instructionalScopeSection = () => section('Instructional scope and lesson depth', [
  line('**A familiar word does not authorize a later-course or later-unit skill.**'),
  '',
  line('Match not only the topic, but the depth at which the supplied lesson teaches it.'),
  bullet('Exposure: students see/hear the idea or vocabulary.'),
  bullet('Recognition/classification: students identify the feature on a graph or sort examples by it.'),
  bullet('Analysis: students calculate or state exact values/intervals associated with the feature.'),
  bullet('Construction: students create an equation/model from the feature.'),
  '',
  line('Never jump upward in that sequence unless the source lesson explicitly does so.'),
  line('Example: a lesson may introduce "absolute maximum/minimum" so students can sort quadratic graphs by that characteristic. That does NOT automatically authorize finding the exact maximum value, solving for a vertex, or constructing an equation from a prescribed extremum.'),
  line('Likewise, a lesson may discuss a graph as increasing/decreasing without authorizing formal increasing/decreasing intervals in interval notation.'),
  '',
  bullet('Scaffolding may reach DOWN to prerequisite skills already taught in earlier grades/courses.'),
  bullet('Scaffolding must never reach UP into a later course/unit merely because MathMaster has a tool capable of it.'),
  bullet('For Algebra I, do not require formal increasing/decreasing/positive/negative intervals in interval notation unless MathMaster has an explicit later-course/extension authorization.'),
  bullet('For Algebra I domain/range, preserve the representation used by the source lesson; do not silently upgrade inequalities/sets/verbal descriptions into interval notation.'),
  bullet('When the same item asks for domain/range both mathematically and in words, establish the inequality/set FIRST and make the verbal part a translation of that work. Do not let a sentence choice reveal bounds before the student has produced the mathematical representation.'),
  bullet('Use a free-written domain/range explanation only when composing mathematical language is itself the objective. Otherwise prefer a constrained translation response after the mathematical representation has been produced.'),
  bullet('If the source only asks students to recognize a family characteristic, use comparison/classification controls rather than `findMaximum`, `findMinimum`, or an equation-construction task.'),
  '',
  line('MathMaster Preflight contains a lesson-depth guard for curated curriculum lessons. If it rejects a question as beyond the current lesson depth, rewrite the question at the source lesson\'s level rather than deleting the guardrail.'),
]);

const sectionBalanceRigorSection = () => section('Classwork versus Practice balance and rigor', [
  line('**Classwork and Practice are not two labels for interchangeable questions.**'),
  '',
  bullet('Classwork: fewer, richer teaching problems. Use the strongest multi-representation and exploratory interactions here, with meaningful Guided Notes when appropriate.'),
  bullet('Practice: broader independent application of the SAME lesson objectives at comparable cognitive rigor, with substantially less scaffolding. Prefer constructed, symbolic, graphing, modeling, or other interactive responses over ordinary multiple choice.'),
  bullet('DOL: a short independent sample of the essential objectives, not a second full Practice set. One-and-done multiple choice can be appropriate here when it cleanly samples the target skill.'),
  bullet('For normal lesson assignments, author only 1–2 concise DOL items aimed at the underlying foundational skill. A prepared student should be able to finish the whole DOL in about 5–7 minutes.'),
  bullet('Lesson DOLs should normally stay at DOK 1–2 and use direct independent evidence: solve, identify, evaluate, interpret, or make one short representation. Do not use an extended investigation, multi-stage modeling workflow, long justification, or direct SAT/ACT/TSIA2/ASVAB-style transfer in a lesson DOL. Reserve that richer assessment structure for Quiz/Test.'),
  bullet('Do not add authored Guided Notes or answer-revealing scaffolds to the DOL. It is a fast independent check of whether the foundation landed.'),
  '',
  line('For a typical two-lesson bundle, aim for about 6–8 substantial Classwork questions and 8–12 Practice questions. This is a target, not a rigid quota; one long composed workflow can count for more instructional work than one short response item.'),
  line('Practice should normally be at least as broad as Classwork. If Classwork has many more questions/opportunities than Practice, rebalance by keeping the best teaching examples in Classwork and moving or rewriting additional applications into Practice.'),
  '',
  bullet('Coverage parity: every major standard/objective taught in Classwork should normally reappear independently in Practice.'),
  bullet('Rigor floor: Practice may remove support, but it must not quietly turn DOK 2–3 Classwork into mostly DOK 1 recognition.'),
  bullet('Interaction parity: if Classwork uses graphs, mappings, tables, modeling, sorting, or representation matching, Practice should retain a meaningful share of those experiences instead of collapsing to mostly simple multiple-response questions.'),
  bullet('Scaffolding reduction: Guided Notes belong primarily in Classwork. Practice should usually run without authored Guided Notes and with fewer hints.'),
  bullet('Inclusion back-up step (optional): a Warm-Up, Classwork or Practice question may carry `"scaffold": { "prompt": "Let’s back up. …", "options": ["…", "…"], "correct": "…" }`, one two-choice question about THIS problem\'s first move that an inclusion student answers after two misses. It never offers the question\'s own answer. Matrix Lab and three-variable Systems Workspace items get one from their structure, so they need none; never put one on a DOL, quiz or test.'),
  bullet('Transfer variety: Practice should use new numbers, contexts, or representations while assessing the same lesson objective; do not merely copy Classwork verbatim.'),
  bullet('Instructional ceiling still wins: never add later-unit/later-course mathematics merely to make Practice look harder.'),
  '',
  line('MathMaster Preflight reports Section Balance & Rigor warnings. They are advisory and teacher-overridable; curriculum instructional-scope violations remain separate hard guardrails.'),
]);

const fidelitySection = () => section('Source representation fidelity', [
  line('**This is the most important rule in this document.**'),
  '',
  line('When you are given instructional material — a lesson, a slide deck, a worksheet —'),
  line('preserve the mathematical representation being taught. The representation *is*'),
  line('part of the skill. Reading a graph and reading a sentence about a graph are'),
  line('different abilities, and only one of them is what the lesson is teaching.'),
  '',
  bullet('A source graph must become an actual MathMaster graph.'),
  bullet('A source table must become a table.'),
  bullet('A number-line task must use a number-line representation.'),
  bullet('A mapping-diagram source task must include the semantic studentAction `buildMapping`; MathMaster chooses the renderer.'),
  bullet('Do not invent a mapping diagram merely because a finite relation can be written as ordered pairs. If the source asks students to plot/classify the points, keep the coordinate-plane representation unless `buildMapping` is an actual student action.'),
  bullet('Ordered pairs stay ordered pairs when that representation is the point.'),
  bullet('A visual relation must not become a verbal description to make authoring easier.'),
  bullet('Never replace "analyse the displayed graph" with prose describing what the graph does.'),
  bullet('Use a prose description of a graph only when interpreting a verbal situation is itself the intended skill.'),
  bullet('When MathMaster has an interactive tool that fits the source task, prefer it over a generic response question.'),
  bullet('Never reveal a classification in the stem and then ask the student to classify it. If `classifyContinuity` is assessed, do not call the relation “discrete” or “continuous” in the givens; if family classification is assessed, do not name the family as a fact.'),
  bullet('Never let the ANSWER BOX reveal the classification either. A roster-form box after "is this discrete or continuous?" has answered the question. MathMaster compiles the domain and range into one branch per classification when the same question asks for both, so the student is asked in the form THEY chose; do not override it with a single fixed `notation`.'),
  bullet('Do not print the equation of a graph the student is being asked to READ. "The graph of f(x) = 2^x is shown — what is its domain?" is answered from memory without looking at the plane. Showing the equation is fine when the student BUILDS the model from it.'),
  bullet('Ask the student to find a feature on the graph before asking them to write its coordinates. Marking the x-intercept and reading off (4, 0) are different skills, and a question that asks only for the written answer cannot tell which half a student could do.'),
  bullet('Never name the figures in a recognition task. Lettered graphs cue the answer — the shipped version of this bug lettered the exponential one "E". Use a `figureMatch` step: MathMaster labels the figures Figure 1..N itself, so no name can hint, and it asks about every figure instead of one.'),
  bullet('Ask only for concepts the assignment has already introduced. A question that needs slope in a lesson that has not taught slope measures whether the student was taught elsewhere.'),
  bullet('When the lesson objective is graphical behavior, the student must actually see the graph. Do not replace graph reading with equation-to-graph inference unless that representation transfer has already been taught in the lesson.'),
  bullet('For V5 questions, use `assessedConstruct: "graphicalBehavior"` when behavior/shape is the target. MathMaster can then enforce that a visible `graph` or `function` is supplied for lessons whose representation scope requires graph reading.'),
  '',
  line('**The specific mistake to avoid.** If you find yourself writing a prompt like'),
  line('"A graph has a vertex at (2, -3)" when the student is supposed to READ a graph — stop.'),
  line('Supply the mathematical function/graph intent and the readGraph action so MathMaster'),
  line('can render the graph instead of replacing it with prose:'),
  '',
  '```json',
  '{',
  '  "prompt": "Use the displayed graph to identify the vertex and y-intercept.",',
  '  "studentActions": ["readGraph", "findVertex", "findYIntercept"],',
  '  "function": { "family": "quadratic", "a": 1, "h": 2, "k": -3 }',
  '}',
  '```',
  '',
  line('MathMaster rejects a question whose prompt mentions "the graph", "the table",'),
  line('"the number line" or "the diagram" when the question carries no such structure.'),
  line('Writing around the check by removing the word "graph" from the prompt is worse'),
  line('than failing it — the student still cannot see what they are being asked about.'),
  '',
  line('**Showing a table the student only reads.** Use this shape ONLY when the source'),
  line('genuinely asks nothing but interpretation — the data is given, and the question is'),
  line('about what it means. Include the `table` object with `columns` and `rows`, and'),
  line('leave `table.answers` out so it renders read-only:'),
  '',
  '```json',
  '{',
  '  "prompt": "The table lists a city\'s recorded rainfall. Describe the trend and name the wettest month.",',
  '  "studentActions": ["multipleResponses"],',
  '  "table": {',
  '    "columns": [{ "key": "month", "label": "Month" }, { "key": "rain", "label": "Rainfall (cm)" }],',
  '    "rows": [{ "month": "May", "rain": 12 }, { "month": "June", "rain": 9 }, { "month": "July", "rain": 4 }]',
  '  },',
  '  "responses": [',
  '    { "id": "trend", "label": "Trend", "type": "choice", "options": ["increasing", "decreasing", "constant", "mixed"], "answer": "decreasing" },',
  '    { "id": "wettest", "label": "Wettest month", "type": "choice", "options": ["May", "June", "July", "same each month"], "answer": "May" }',
  '  ]',
  '}',
  '```',
  '',
  line('For response parts, do not send ordinary words through a math field. If the answer is'),
  line('a finite category (for example time/distance, linear/quadratic/exponential, or'),
  line('finite/infinite), author `type: "choice"` with explicit `options`. If the student'),
  line('must type a word or explanation, author `type: "text"`. Reserve the default math'),
  line('entry for actual mathematical notation. Finite roster-form sets are semantic'),
  line('answers, not strings: an answer such as `{-4, -3, -2}` is recognized as a set'),
  line('automatically, and MathMaster accepts equivalent element order and MathLive brace'),
  line('serialization. You may explicitly use `type: "set"`, but it is not required.'),
  '',
  line('**Do not reach for this shape when the source asked for more.** If the source says'),
  line('write the function, complete the table, graph it, and classify the relationship,'),
  line('then a table with two text boxes has deleted three of the four things the student'),
  line('was supposed to do. Keep the required verbs in studentActions so MathMaster composes the needed stages.'),
  '',
  line('When a prompt refers to a table, include the table data in the V5 question. MathMaster'),
  line('chooses the compatible renderer from studentActions; do not add an internal type to force it.'),
]);

const taskFidelitySection = () => section('Source task fidelity', [
  line('Representation fidelity is about what the student LOOKS AT. This rule is about'),
  line('what the student DOES, and it is violated more often.'),
  '',
  line('**Preserve every important mathematical action in the source task, not just its'),
  line('topic or its representation.** If the source asks students to write a function,'),
  line('complete a table, construct a graph, determine domain and range, and classify the'),
  line('relationship, the generated assignment must assess those actions. Do not delete'),
  line('task verbs because a narrower MathMaster tool is easier to author.'),
  '',
  line('**How to apply it.**'),
  bullet('Inventory the source verbs before authoring. Write, graph, complete, plot, determine, classify, explain, compare.'),
  bullet('Map every verb you selected to a student action in the generated question.'),
  bullet('If one coherent V5 question cannot carry all the actions, split the task across two tightly related questions rather than silently dropping actions.'),
  bullet('A verb you drop is a skill the assignment no longer assesses. That is a content decision, not a formatting one.'),
  '',
  line('**The reductions to watch for.** Each produces valid JSON and a poorer assignment'),
  line('than the source it came from:'),
  '',
  bullet('Generic response fields where the student was supposed to BUILD something. Typing "discrete" is not constructing a graph.'),
  bullet('identifyQuantities alone when the source also asks for an equation, table, graph, or reasonable domain/range.'),
  bullet('completeTable alone when the source also asks the student to construct or analyze the graph of those same values.'),
  bullet('buildMapping without plotRelation when the source explicitly requires both a mapping diagram and coordinate-plane plot.'),
  bullet('readGraph/analyze actions where the source explicitly asks the student to construct the graph; use constructGraph for that task.'),
  '',
  line('**Worked example.** A source task reads: "A group sells bars for $2 each. Write a'),
  line('function for the money collected, complete the table, graph it, state the reasonable'),
  line('domain and range, and say whether it is discrete or continuous."'),
  '',
  line('That is six verbs. Keep them in ONE V5 question when they describe one mathematical'),
  line("model. MathMaster composes the workflow from studentActions and threads the student's"),
  line('own equation into the table and graph stages:'),
  '',
  '```json',
  '{',
  '  "prompt": "A group sells up to 5 bars for $2 each. Build one model, then state the reasonable domain and range and classify the relationship.",',
  '  "scenario": "A group can sell 0 through 5 whole chocolate bars for $2 each.",',
  '  "studentActions": ["identifyQuantities", "writeEquation", "completeTable", "constructGraph", "stateDomain", "stateRange", "classifyContinuity"],',
  '  "quantities": [',
  '    { "id": "bars", "label": "Bars sold", "unit": "bars" },',
  '    { "id": "money", "label": "Money collected", "unit": "dollars" }',
  '  ],',
  '  "correctIndependentId": "bars",',
  '  "correctDependentId": "money",',
  '  "function": { "family": "linear", "m": 2, "b": 0, "domain": { "min": 0, "max": 5 } },',
  '  "table": {',
  '    "columns": [{ "key": "x", "label": "Bars sold" }, { "key": "y", "label": "Money collected" }],',
  '    "rows": [{ "x": 0 }, { "x": 1 }, { "x": 2 }, { "x": 3 }, { "x": 4 }, { "x": 5 }]',
  '  },',
  '  "answerModel": {',
  '    "equation": "y=2x",',
  '    "domain": "{0,1,2,3,4,5}",',
  '    "range": "{0,2,4,6,8,10}",',
  '    "continuity": "discrete"',
  '  },',
  '  "notation": "set"',
  '}',
  '```',
  '',
  line('**Dependency rule:** do not duplicate a hidden answer key in the table or graph just'),
  line('to make later stages work. In `functionModeling`, the table is evaluated from the'),
  line("equation the STUDENT wrote. The graph is then constructed from the STUDENT'S"),
  line('completed table (and the equation lineage carried with it). If the equation and'),
  line('table disagree, the graph stage waits for the student to reconcile them instead of'),
  line('silently switching to the authored correct function.'),
  '',
  line("For a continuous model the graph stage plots the student's table points and asks"),
  line('the student to draw the continuous function through them. For a discrete model it'),
  line('plots only the ordered pairs. Use the separate-question split only when the source'),
  line('really contains separate tasks, not to work around a missing dependency.'),
  '',
  line('**Choosing a graph for an analysis question.** When the target is identifying BOTH'),
  line('increasing and decreasing intervals, choose a function that visibly does both. A'),
  line('parent cubic is increasing everywhere, so asking for its decreasing intervals has'),
  line('an empty answer — answerable, but it teaches nothing and reads as a trick. Ask for'),
  line('an empty interval only when the lesson specifically intends that idea.'),
]);

const planningSection = () => section('Plan before you generate', [
  line('Before writing any JSON, work through this silently. Do not include it in your'),
  line('output — the output is still one JSON object and nothing else.'),
  '',
  line('**1. What does the source teach?** List the mathematical content: interval and'),
  line('inequality notation, domain and range, increasing/decreasing, positive/negative,'),
  line('relations, discrete versus continuous, contextual domain and range, and so on.'),
  '',
  line('**2. What representations does the source use?** Count them: number lines,'),
  line('coordinate graphs, piecewise graphs, smooth curves, ordered pairs, tables,'),
  line('mapping diagrams, equations, real-world contexts.'),
  '',
  line('**3. Match the mix.** The finished assignment must reflect the representation mix'),
  line('of the source. A graph-heavy source must produce a graph-heavy assignment. If the'),
  line('source teaches domain and range with twenty graphs, an assignment with zero'),
  line('rendered graphs is wrong however well its JSON validates.'),
  '',
  line('**4. Prefer fewer, richer questions.** One graph carrying four sub-answers through'),
  line('`analysisRequests` or `multiAnswer` beats four separate prose questions about the'),
  line('same graph. Aim for 10-12 substantial questions rather than 20 thin ones.'),
]);

/**
 * The complete AI-facing authoring contract, generated from the live registries
 * rather than maintained by hand. Paste the result into any AI assistant and it
 * knows exactly what MathMaster will accept.
 */
const compactTeksSection = (courseId = null) => {
  const requested = String(courseId || '').trim();
  const courses = requested
    ? TEXAS_MATH_ACTIVE_COURSES.filter((course) => course.id === requested)
    : TEXAS_MATH_ACTIVE_COURSES;
  return courses.flatMap((course) => {
    const lines = [`### ${course.label || course.id}`];
    (TEXAS_STANDARDS_BY_COURSE[course.id] || []).forEach((standard) => {
      lines.push(`- ${standard.code} — ${standard.description}`);
    });
    lines.push('');
    return lines;
  }).join('\n');
};

/*
 * THE HONORS DEPTH RULE, AS THE HONORS CHECK ENFORCES IT.
 *
 * Authors met this rule only when an import was blocked for an Honors class.
 * Its numbers, the names of its areas and the taskType values that count for
 * modeling / application are read from the check's own definitions
 * (courseRigor.js), so this text cannot ask for more or less than
 * inspectHonorsRigor does.
 */
const honorsDepthRuleLines = () => {
  const areas = HONORS_DEPTH_AREAS.map((key) => HONORS_CHECK_LABELS[key]).join(', ');
  const declared = MODELING_TASK_TYPES.map((value) => `\`"taskType": "${value}"\``).join(' or ');
  return [
    `- A full Honors assignment needs ${HONORS_CHECK_LABELS.coreTeks} and at least ${HONORS_DEPTH_REQUIRED} of the ${HONORS_DEPTH_AREAS.length} depth areas (${areas}). One of them must be ${HONORS_CHECK_LABELS.higherOrderReasoning}: at least one question with \`"dok": 3\` or higher, whose work really is DOK 3. Preflight blocks an assignment that falls short for an Honors class.`,
    `- Mark a real-world modeling or application question with ${declared}. The Honors check then counts it for ${HONORS_CHECK_LABELS.modelingApplication} whatever its wording, so a problem under a textbook heading such as "APPLY MATH" is not missed. \`taskType\` names a question's main task: do not use these values for other work.`,
  ];
};

/**
 * The sections that carry semantic V5 authoring guidance.
 *
 * Renderer/type recipes and tool ids used to leak into this public contract.
 * That directly contradicted V5's rule that authors describe studentActions and
 * mathematics while MathMaster chooses the renderer. Keep this list semantic:
 * source fidelity, instructional depth, section balance, exam fidelity, and
 * course standards only.
 */
const guidanceSections = () => [
  fidelitySection(),
  taskFidelitySection(),
  activityRoleSection(),
  instructionalScopeSection(),
  sectionBalanceRigorSection(),
  planningSection(),
  examSection(),
  ccmrCrosswalkSection(),
].filter(Boolean);

export const AUTHORING_INTENT_SCHEMA_VERSION = 5;
export const AUTHORING_INTENT_SCHEMA_NAME = 'MathMaster Assignment V5';

/** The section that explains every action, built from authoringCards.js. Only with the cards on. */
export const ACTION_CARDS_SECTION = 'How to write each action';

const cardsFor = (courseId) => ACTION_CARDS.filter((card) => !courseId || !card.courses || card.courses.includes(courseId));

/** Every action an AI may name for this course: the sheet's own list, the ones only a card names, and none whose card is for another course. */
const actionsWithCards = (courseId) => {
  const suited = new Set(cardsFor(courseId).flatMap((card) => card.actions));
  const carded = new Set(ACTION_CARDS.flatMap((card) => card.actions));
  return [...new Set([...AUTHORING_INTENT_V5_ACTIONS, ...suited])].filter((action) => suited.has(action) || !carded.has(action));
};

const actionCardLines = (courseId) => [
  `## ${ACTION_CARDS_SECTION}`,
  'Each example is a real question that MathMaster builds and marks correctly. Copy its fields, not its numbers. Add `primaryStandard`, `dok` and `difficultyBand` to every question.',
  ...cardsFor(courseId).map((card) => [
    `- ${card.actions.map((action) => `\`${action}\``).join(', ')}: ${card.does} Supply: ${card.supply}`,
    `  \`${JSON.stringify({ studentActions: [...(card.with || []), card.actions[0]], ...card.example })}\``,
  ].join('\n')),
  '',
];

/**
 * Canonical teacher-facing Assignment V5 contract. Outside AIs author
 * mathematical intent; MathMaster chooses renderer implementation details.
 */
export const buildAuthoringContract = ({ generatedAt = new Date(), courseId = null, includeLiveChallenge = false, cards = AUTHORING_CARDS } = {}) => [
  `# ${AUTHORING_INTENT_SCHEMA_NAME}`,
  `Generated from MathMaster on ${generatedAt.toISOString().slice(0, 10)}.`,
  '',
  'Return exactly one JSON object with schemaVersion 5 and nothing else.',
  'MathMaster V5 is the assignment contract and persistence source of truth.',
  'Describe the mathematics, representations, standards, and what the student must DO. MathMaster chooses internal React renderers and storage plumbing.',
  '',
  '## Required assignment shape',
  '```json',
  '{',
  '  "schemaVersion": 5,',
  '  "assignment": {',
  '    "title": "Descriptive title",',
  `    "courseId": "${courseId || 'algebra1'}",`,
  '    "folder": "Algebra I/Module 1/Functions",',
  '    "instructionalPurpose": "lesson",',
  '    "gradingPurpose": "classwork"',
  '  },',
  '  "variantPolicy": {',
  '    "mode": "personalized",',
  '    "sectionModes": { "warmup": "shared", "classwork": "shared", "practice": "personalized", "dol": "personalized" }',
  '  },',
  '  "differentiationPolicy": { "mode": "bounded", "allowStandardChange": false, "preserveAssessmentFidelity": true },',
  '  "supportPolicy": { "mode": "inheritStudentProfile", "modificationsAllowed": false },',
  '  "toolPolicy": { "calculator": "inherit", "keyboard": "auto" },',
  '  "deliveryPolicy": { "sectionGating": "rolePolicy" },',
  '  "gradingPolicy": { "attemptPolicy": "rolePolicy", "scoring": "platformDefault" },',
  '  "evidencePolicy": { "gradeEligible": true, "masteryEligible": true, "recommendationEligible": true, "analyticsEligible": true },',
  '  "outputProfiles": {',
  '    "digital": { "enabled": true },',
  '    "studentWorksheetPdf": { "enabled": true, "includeWorkspace": true },',
  '    "teacherWorksheetPdf": { "enabled": true, "includeAnswers": true, "includeSolutions": true, "includeWorkspace": true },',
  '    "answerKeyPdf": { "enabled": true, "includeAnswers": true, "includeWorkspace": false },',
  '    "lessonNotesPdf": { "enabled": true, "targetPages": 2, "sections": [] }',
  '  },',
  '  "classroomIntegration": { "enabled": true },',
  '  "provenance": { "contentRelease": null, "templateVersion": null, "generatorVersion": null, "graderVersion": null },',
  '  "preflight": { "required": true },',
  '  "sections": [',
  '    { "role": "warmup", "title": "Warm-Up", "questions": [] },',
  '    { "role": "classwork", "title": "Classwork", "questions": [] },',
  '    { "role": "practice", "title": "Practice", "questions": [] },',
  '    { "role": "dol", "title": "DOL", "questions": [] }',
  '  ]',
  '}',
  '```',
  '',
  '## Section rules',
  '- Valid roles: warmup, classwork, practice, dol, quiz, test.',
  '- Use sections, never top-level questions or activities.',
  '- Warm-Up/Classwork/DOL may be shared while Practice is personalized or adaptive.',
  '- DOK and difficulty are separate: dok is 1–4 cognitive complexity; difficultyBand is 1–5 instructional difficulty.',
  '',
  '## Question authoring',
  '- Every question needs a student-facing prompt, a primary standard/alignment, and studentActions.',
  '- Do NOT author type, toolId, functionSpec, analysisRequests, viewport bounds, Firestore fields, attempts, mastery weights, readiness, or other runtime plumbing.',
  '- Preserve source representation fidelity: graph tasks show graphs, table tasks show tables, mapping tasks use mappings, number-line tasks use number lines.',
  '- For constructInterval/number-line inequalities, finite graph min/max values are DISPLAY bounds only. For an unbounded ray or union, use null for the mathematical unbounded endpoint; never turn the viewport edge into a closed or open mathematical endpoint.',
  '- When the student is supposed to perform algebraic solving steps, use studentActions ["solveStepByStep"] and supply the equation. Do not replace the solving process with several answer boxes merely because there may be multiple solutions.',
  '- solveStepByStep is the semantic gateway for the full MathMaster solving workspace. MathMaster automatically routes ordinary linear equations to the balance workspace and routes absolute-value equations, inequalities/compound inequalities, and squared/completing-the-square structures to the advanced relation workspace. Do not author type/toolId to choose between them.',
  '- Reference information is not a hint or an answer key. Omit `referenceInfo` when the prompt already contains the givens the student needs.',
  '- Use `referenceInfo` only for source facts or data the student must repeatedly consult while working. Never place a student conclusion in `referenceInfo`: independent/dependent roles, the equation/model, domain, range, continuity, axis labels, scale, transformed values, table outputs, intercepts, extrema, or another answer the student is being asked to determine.',
  '- If the source explicitly gives one of those facts and the question assesses something else, it may remain visible as a given. Otherwise the student must do that thinking in the workspace.',
  // questionWeight is a validated V5 field, but the contract never mentioned it,
  // so every AI-authored assignment arrived with everything weighted equally and
  // the teacher had to run a separate weight review to fix work the author
  // already understood. The range is read from the live constants.
  `- \`questionWeight\` is optional and defaults to ${DEFAULT_QUESTION_WEIGHT}. Set it when a question carries clearly more or less graded work than a normal single-step item.`,
  `- Valid range ${MIN_QUESTION_WEIGHT} to ${MAX_QUESTION_WEIGHT}, in increments of 0.25. Typical: 0.5-0.75 short, 1 normal, 1.25-2 involved, 2.5-4 substantial multipart construction or modeling.`,
  '- Weight the required student work, not the prompt length. A wordy one-step question is still weight 1. Do not raise a weight merely because DOK or difficulty is high; the question must actually carry more graded responsibility.',
  '- Generated expected answers must be derived from the same generator parameters as the prompt.',
  '- Do not pad accepted answers with equivalent formatting variants already handled by MathMaster equivalence grading.',
  '- Treat the generated answer/expected value as the canonical mathematical key. If acceptedAnswers/accepted is present, it must contain only genuinely different correct answers and must remain mathematically consistent with the canonical key.',
  '- Do not use gradingMode unless the task truly needs it. equivalentExpression is for expressions only; never use it for equations or when the prompt requires a specific form such as factored form, vertex form, standard form, slope-intercept form, or simplest radical form.',
  '- A factoring answer uses gradingMode "factoredForm" with its key written completely factored, e.g. "3x^2(2x+y)(4x^2-2xy+y^2)". Any factor order, and a minus sign moved between factors, is accepted; an expanded or less completely factored answer is not.',
  '- A "simplify" answer with radicals or rational exponents uses gradingMode "simplestRadicalForm" with a simplified key, e.g. "5a^2b^4√b", "cbrt(6x^2)/(3x)" or "x^(1/3)/x" (√, sqrt( ), cbrt( ), ∛, ∜ and root(n)( ) all read as roots). Any arrangement of the simplified value is accepted in the key\'s notation (radicals, or rational exponents); the question retyped, an unsimplified form or a decimal is not.',
  '- Generic answerFields/responseFields are auto-graded and therefore require a grading key. Teacher-reviewed explanations must use the platform\'s composed/teacher-review interaction rather than an unkeyed generic field.',
  '- If a response requires justification, comparison, or explanation, author the response part explicitly; do not collapse it to one numeric field.',
  '- Pure finite-choice questions are ONE ATTEMPT per generated version. In Warm-Up/Classwork/Practice, offer a replacement only when the question has a real generator or at least two authored variants so the replacement is mathematically fresh; never reset the same static choices and call that a new question. DOL/Quiz/Test remain one-and-done.',
  // FB05 (owner, 2026-10-16): one-try choice items get a reason per option.
  // oneTryChoice.js shows the chosen option's line after the single try; no
  // lesson had one because this text never asked for them.
  '- Because a pure finite-choice question has one try, give each of its choice responses a one-line reason per option, keyed by the option\'s exact text: `"optionRationales": { "increasing": "…", "decreasing": "…", "constant": "…", "mixed": "…" }`. The student reads the reason for the option they chose after that try. A wrong option\'s reason names the mistake that leads to it without stating the right answer; the right option\'s reason says why it is right. A question a platform family builds takes none: the family writes its answer fields.',
  '- Ordinary course Classwork and Practice should not default to multiple choice. Prefer constructed responses, graphing, modeling, tables, mappings, or other interactions that require students to produce mathematics. Multiple choice is more natural for a concise DOL/checkpoint or when authentic CCMR assessment format requires it.',
  '- Finite-choice questions should still provide meaningful distractors, normally at least four options when the mathematics supports them. For binary concepts, use rationale-based distractors when appropriate rather than making the item a trivial coin flip.',
  '- Do not rely on authored option order to communicate meaning or correctness. MathMaster keeps a stable shuffled order during a question attempt so the first authored option is not automatically displayed first.',
  '- For Algebra I domain/range tasks, prefer inequality notation (for example 0 ≤ x ≤ 4 or y ≥ 0). Do not introduce interval notation unless the source or teacher explicitly requests it; interval notation is normally deferred until Algebra II in this course sequence.',
  '- If studentActions includes identifyQuantities, supply at least two selectable quantities with unique ids plus correctIndependentId and correctDependentId that reference those ids. If the situation does not actually define a dependent quantity, do not invent one just to use the quantity-role interaction; ask the meaningful domain/continuity question directly.',
  '- If a multiple-choice task asks students to choose among graphs, preserve every candidate graph as a visible graph card. Never reduce A/B/C graph choices to text labels with no graphs.',
  '- In buildFunctionFromConstraints tasks, use a vertexQuadrant constraint when the source only requires a vertex/extremum to lie in Quadrant I, II, III, or IV. Never invent one exact vertex coordinate just to make the builder gradeable.',
  '- For authored responseFields, use the semantic inputProfile that matches the answer: choice, text, number, expression, equation, interval, inequality, set, or orderedPair.',
  '- A number field (inputProfile "number") takes one value, written any way a single number is written (a fraction, a decimal, a mixed number, scientific notation), never a calculation: "64 - 6" is not accepted for 58. Key it as the value. Only when the calculation itself is the answer, set "allowArithmetic": true on that response field.',
  '- Never use inputProfile "text" merely because the answer will be typed. Mathematical responses belong in MathInput; plain text is for genuine word/phrase responses.',
  '- MathMaster infers answerFormat and required mobile keys from the expected response (parentheses, commas, variables, fractions, roots, exponents, interval/set symbols, inequalities). Do not micromanage keypad layout.',
  '- requiredSymbols is only for an unusual symbol the expected response cannot reveal on its own. Preflight blocks any response whose required notation cannot be guaranteed on the controlled mobile keypad.',
  '',
  '## Question Families (per-student versions and Recovery)',
  '- A question that should give every student their OWN version references a Question Family with a `questionFamily` block. MathMaster then guarantees different students in a class get different questions, the same student gets the same question back on reload or another device, and the server can rebuild and grade exactly what each student saw.',
  '- DOL questions should reference a Question Family. It is what keeps classmates from sharing an exit ticket and what lets MathMaster generate a Practice-based Recovery after the DOL closes. A DOL whose questions cannot vary should set its section mode to "shared" so the teacher is not told otherwise.',
  '- Platform family: `"questionFamily": { "id": "linear.twoStepEquation", "version": 1, "constraints": { "solutionRange": [-8, 8] } }` on a question that still has its own prompt, studentActions and alignment. The family writes the numbers, the answer key and the answer fields; do not author them. `{{equation}}` / `{{points}}` in the prompt are replaced with the generated mathematics.',
  '- Assignment-local family: keep the question\'s `generator` (finite integer `parameters`, `derived`, `constraints`) and `{{placeholders}}`, and add `"questionFamily": { "scope": "assignment" }`. Every parameter needs a finite min/max so MathMaster can count the distinct versions.',
  '- A family writes QUESTIONS only: never solution steps, hints or worked solutions, and it never makes a tool show more than it otherwise would.',
  '- An unpinned reference always means version 1. A constraint only a later version has (`solutionCase`, `distribute`, `coefficientForm` on linear.multiStepEquation v2) needs that `"version"`; Pre-Flight blocks a constraint the referenced version would ignore. A version listed with strict constraints refuses any constraint, value or tool it cannot honour instead of using a default.',
  '- Special cases: `"questionFamily": { "id": "linear.multiStepEquation", "version": 2, "constraints": { "solutionCase": "mixed", "distribute": true } }` gives each student an equation with one solution, no solution or infinitely many (answered "No solution" / "All real numbers" in Step Algebra); `"questionFamily": { "id": "systems.algebraic2x2", "version": 1, "constraints": { "solutionCase": "none" } }` on a systemsWorkspace question gives parallel systems (add `"method": "substitution"` or `"elimination"` to the question to require a method; otherwise the student chooses). `"mixed"` gives the cases in equal shares across a class.',
  '- Platform families available now:',
  ...questionFamilyCatalogLines(),
  '',
  '## Multiple Representations boards (`representationBridge`, mode `linearMultipleRepresentations`)',
  '- `"interactionMode": "worksheet"` (the default when omitted): the student fills in every card directly.',
  '- `"interactionMode": "process"`: the student ESTABLISHES the key facts — slope, intercepts, points — with a method of their choice before the cards that need them open, reading a fact where the GIVEN shows it and deriving it where the GIVEN hides it. Choose it when the lesson is about where each fact comes from. Author no answers or steps for it: MathMaster offers the methods and marks the process.',
  '- Optional `"process": { "strategies": { "slope": ["riseRun"] } }` limits the methods for a fact (slope, yIntercept, xIntercept, point). Methods: readSlopeIntercept, readPointSlope, readScenario, solveForY, substituteZero, graphCrossing, graphPoint, riseRun, twoPointFormula, tableDelta, tableRead, tableRow, extendTable, solveForB, evaluateAtX. Pre-Flight refuses a method the GIVEN cannot use and a limit no student could complete.',
  '',
  '## Matrix Lab (Algebra II, A2.3B — matrices and solving systems with technology)',
  '- Matrices are named givens: `"matrices": { "A": { "rows": [[2, -1, -2], [3, 1, -2]], "rowLabels": [...], "colLabels": [...], "rowTitle": "Width", "colTitle": "Size" } }`. Cells are numbers or fraction text ("2/3"). Labels are optional. Any question type may show `matrices` (with an optional `"matrixLayout": ["Nov", "+", "Dec"]`).',
  '- `locateMatrixElements`: `"matrix": "A"`, `"askDimensions": true`, `"targets": [{ "id", "kind": "tap", "row", "col" }]` (tap a₍ᵢⱼ₎) or `{ "kind": "notation", "row", "col", "description": "the number of size 10E shoes" }` (write the notation).',
  '- `operateOnMatrices`: `"left": "A", "right": "B"`, optional `"operation": "add"`. The student decides whether the result is defined and its size (`askDefined`, default true), fills it in (`fillResult`, default true), and optionally judges `"judgeInverse": true`. `"showExpansion": true` shows the row × column terms of the cell being filled as a scaffold; `"showExpansion": "fading"` (for Practice) shows them for the first cell and then only when the student asks, and never on an exit ticket, quiz or test.',
  '- `writeMatrixEquation` and `solveMatrixEquation`: `"equations": ["2x - y - 2z = 3", "5x = -4y", ...]` in x, y, z (any form — the student writes standard form). The platform derives A, B and the solution; do not author them. Solve adds the matrix calculator; `"askInverse": true` also asks for A⁻¹; `"variableMeanings": { "x": "small baskets" }` labels the answers. `"startFrom": { "A": [[...]], "B": [...] }` pre-fills a matrix equation to correct. `"showEquations": false` makes it a modeling task: the system is hidden and the student writes A and B from the words (any row order, any nonzero multiple of an equation counts).',
  '- `completeSingularSystem`: two `equations` and `"targets": [{ "id": "none", "classification": "none" }, { "id": "many", "classification": "many" }]`; the student writes a third equation for each.',
  '- `"technology": { "operations": ["multiply", "add", "inverse", "inverseTimes"] }` lists the calculator commands allowed; `false` hides the calculator. Omit it on by-hand items.',
  '',
  '## Radical Workshop (Algebra II, A2.7G — radicals and rational exponents)',
  '- `simplifyRadical`: `"radical": { "index": 2, "coefficient": 3, "radicand": "72x^5y^2" }`. Index 2 or 3; the radicand is an integer (negative only under a cube root) times letters with whole-number exponents. The student factors the radicand (largest perfect power × leftover), then writes outside ⁿ√inside. `"factorStep": false` asks for the result only; `"assumePositive": true` when the prompt says every variable is positive (no absolute values). Do not author the answer: the platform derives the simplest form and accepts every equal way of writing it.',
  '- `radicalToExponent`: `"radical": { "index": 4, "coefficient": 5, "base": "x", "power": 3, "powerPlacement": "inside" }` (base a letter or a whole number ≥ 2; index 2–6; a power that is not a multiple of the index). `"reduceExponent": false` accepts an equal exponent not in lowest terms.',
  '- `exponentToRadical`: `"rationalExponent": { "coefficient": 1, "base": "x", "numerator": 2, "denominator": 3 }` (lowest terms, denominator 2–6). `"radicalForm": "inside"` or `"outside"` only when the prompt fixes where the power goes; the default `"any"` accepts both.',
  '',
  '## Answer Formats (answer types other than typing and single multiple choice; docs/platform/RESPONSE_FORMATS_TOOL.md)',
  '- Text with blanks marks each drop-down or answer box `[[id]]`; a stacked fraction of two boxes is `[[frac:numId/denId]]`. Mathematics goes in $...$ anywhere (options, sentences, tiles, rows, columns). Ids: letters, digits, - _ . (never __proto__, constructor or prototype). Every format is all or nothing unless `"partialCredit": "perPart"`; a partly completed answer always scores 0. STAAR ends in 2027; the new state test (SST) lists only multiple choice, multiple select, inline choice (drop-down) and multi-part items for math.',
  '- `selectMultiple`: `"options": [{ "id": "a", "label": "$y = -3x + 8$" }, …]` (3–12), `"correctChoices": ["a", "c"]` (at least 2: one correct answer is multiple choice, which is not authored), `"selectCount": 2` (equal to the number of correctChoices). The student sees "Select TWO correct answers." with the count in bold. perPart scores the share of correct selections.',
  '- `chooseFromDropdown`: `"sentence": "The graph of $g$ [[rel]] the graph of $f$."` (or `"sentences": [...]`), `"dropdowns": [{ "id": "rel", "label": "How the graphs compare", "options": ["is parallel to", "intersects"], "correctOption": "is parallel to" }]`. Options are strings or { id, label }; a key names an id or the exact label.',
  '- `placeTiles`: `"tiles": ["0", "240", { "id": "le", "label": "≤" }, …]`, `"lines": ["[[low]] [[op1]] $y$ [[op2]] [[high]]"]`, `"boxes": [{ "id": "low", "label": "Least value", "correctTile": "0" }, …]`. `"reuseTiles": true` lets a tile be used more than once ("Each answer may be used more than once."); otherwise each is used once ("Not all answers will be used."). `"correctTiles": [..]` accepts several tiles in one box; `"acceptedPlacements": [{ "num": "p5", "den": "n2" }]` accepts another whole arrangement (5 over −2 for −5/2).',
  '- `matchTableGrid`: `"rowHeader": "Ordered Pair"`, `"columns": ["In the solution set", "Not in the solution set"]` (2–4), `"rows": [{ "id": "p1", "label": "$(2, 3)$", "correctColumn": "In the solution set" }, …]` (2–12). One choice per row.',
  '- `"presentation": "staar"` gives one item the test-style look; a test-style screen switches every item at once.',
  '',
  '## Common studentActions',
  (cards ? actionsWithCards(courseId) : AUTHORING_INTENT_V5_ACTIONS).join(', '),
  '',
  ...(cards ? actionCardLines(courseId) : []),
  '## Supports and adaptive differentiation',
  '- Never embed a studentId, IEP/504/EB profile, accommodation list, modification, or student-specific support setting in Assignment V5 or in a question. supportPolicy must inherit entitlements from the server-side student profile resolver.',
  '- Standard Assignment V5 content keeps supportPolicy.modificationsAllowed false. A curriculum modification changes WHAT is taught and belongs in the separate modified-curriculum evidence/reporting path; accommodations only change access.',
  '- Adaptive band profiles may vary numbers, context, scaffolding, generator parameters, and bounded rigor. They may not change the assigned standard/alignment, question/tool identity, assessed construct, section role, calculator policy, support policy, or assessmentContext.',
  '- If a band profile declares difficultyBand/generatorBand, it must match the profile key. Only author band profiles that sit inside the role-appropriate live adaptation envelope around the assigned difficulty/DOK.',
  '- DOL, quiz, and test rigor is comparable by default and is not silently levelled per student. Differentiated assessment requires an explicit teacher decision outside normal authoring.',
  '- Honors status is inherited from the destination class. Do not author honors/isHonors/courseLevel or a forced Honors mode into questions or student records.',
  '',
  '## Honors + CCMR Practice',
  '- Do not author honors/isHonors/courseLevel. Honors placement comes from the destination class.',
  '- For Honors, deepen reasoning, representation, modeling, justification, and transfer while preserving the assigned course TEKS and lesson ceiling.',
  ...honorsDepthRuleLines(),
  '- In a full Honors assignment with independent Practice, aim for about 15% authentic exam-style CCMR Practice over the recent sequence: normally 1 item in a 5–8 question Practice section or 1–2 in a 9–12 question Practice section.',
  `- Warm-Ups/DOLs with ${HONORS_CHECKPOINT_MAX_QUESTIONS} or fewer questions are exempt from the depth rule and the CCMR-share expectation; they need only ${HONORS_CHECK_LABELS.coreTeks}.`,
  '- Do not turn every Honors question into test prep; the exam-style item is a deliberate transfer check.',
  '',
  '## CCMR / assessment fidelity',
  '- Use assessmentContext only for genuine exam-style content.',
  '- A direct CCMR item must carry both TEKS alignment and the matching digitalSAT/ACT/TSIA2/ASVAB domain alignment.',
  '- Preserve authentic vocabulary/register, task structure, representation, and distractor style for the named assessment.',
  '- A TEKS label does not by itself authorize an assessment-domain claim; use the approved crosswalk and stay inside any partial-overlap limits.',
  compactCcmrCrosswalkSection(courseId),
  '',
  '## PDF / printable output',
  '- Digital and printable assignments use the same resolved questions. Never author a second PDF question set.',
  '- studentWorksheetPdf, teacherWorksheetPdf, and answerKeyPdf are supported from the same resolved questions. Teacher/key output must never be authored as a separate question bank.',
  '- lessonNotesPdf is for the separate two-page notes/resource handout for normal lesson assignments.',
  '- If lessonNotesPdf.enabled is true, set targetPages to 2 and author the notes in the same JSON build: include a learningGoal and at least two content-bearing sections (for example key ideas/vocabulary plus a worked example or reference pattern). Never enable lessonNotesPdf with an empty sections array; blank placeholder notes must never be published to students or Google Classroom.',
  '- Printable worksheets preserve the same mathematical representation as digital delivery. Do not replace a graph, table, number line, or mapping task with prose merely to make it printable.',
  '- Do not author a second PDF-only copy of a question or a solved visual for the student worksheet. MathMaster derives printable givens and construction workspace from the resolved question and reveals solved visuals only in teacher/key output.',
  '- Keep printable tables to at most 8 columns and 18 rows per question, and graph-choice sets to at most 6 choices. Split a larger task into coherent questions instead of forcing unreadable scaling.',
  '- Keep long scenarios/solutions concise enough to fit with their required visual. Preflight blocks a question that cannot fit on one portrait worksheet page without clipping.',
  '',
  '## Course TEKS',
  compactTeksSection(courseId),
  '',
  '## Live assignment repair boundary',
  '- Assignment V5 is the creation/draft format. It is NOT the bulk-repair artifact for an assignment that is already live or has student history.',
  '- If the teacher says students have already received/worked on the assignment, do not return a full repaired Assignment V5 JSON for import over the live assignment.',
  '- Use the live Assignment Question Editor → Copy repair request for AI. That prompt contains the protected before-state and requires kind "mathmasterSafeLiveRepairPack" with replacementQuestions keyed to existing question IDs.',
  '- Safe live packs may change only MathMaster-approved response-entry mechanics. They may not silently rewrite prompts, mathematics, graphs/tables, standards, question IDs/order, weights, or student state.',
  '',
  // Only in the "liveChallenge" slice: an assignment prompt never carries it
  // (liveChallengeContract.js).
  ...(includeLiveChallenge ? liveChallengeSectionLines() : []),
  '## Output',
  'Return exactly one MathMaster Assignment V5 JSON object. Older assignment formats and raw question arrays are unsupported.',
  ...guidanceSections(),
].join('\n');

/**
 * Retained so the callers that still import this name keep working. There is
 * one public authoring contract; this is not a second, richer one.
 */
export const buildAdvancedAuthoringContract = (options = {}) => buildAuthoringContract(options);

export const buildFixRequest = ({ rawJson = '', errors = [], warnings = [] } = {}) => {
  const errorList = (Array.isArray(errors) ? errors : [errors]).filter(Boolean);
  const warningList = (Array.isArray(warnings) ? warnings : [warnings]).filter(Boolean);
  const aiSafeWarnings = warningList.filter((warning) => !/(TEKS|alignment|mastery|standard)/i.test(String(warning)));

  // A model asked to fix an import whose authoring rules it cannot see tends to
  // "fix" it by reaching for plumbing it half-remembers. It gets the semantic
  // rules instead — what a question must DO — which is what V5 actually wants.
  const rules = buildContractSlice({
    sections: ['Question authoring', 'Common studentActions'],
  });

  return [
    `# Fix this ${AUTHORING_INTENT_SCHEMA_NAME} JSON`,
    '',
    'MathMaster accepts Assignment V5 only. Fix only the mathematical/content omissions named below.',
    'KEEP schemaVersion 5 and sections[]. Do not add renderer plumbing or older assignment formats.',
    'Do not add type, toolId, functionSpec, analysisRequests, viewport bounds, Firestore fields, or platform-owned state.',
    'Preserve studentActions unless the task itself is contradictory.',
    '',
    '## Validation errors that must be fixed',
    ...errorList.map((error, index) => `${index + 1}. ${error}`),
    ...(aiSafeWarnings.length ? ['', '## Safe warnings to clean up', ...aiSafeWarnings.map((warning) => `- ${warning}`)] : []),
    '',
    '## V5 repair rules',
    '- Return exactly one JSON object with schemaVersion 5.',
    '- Keep the same assignment, sections, alignments, assessmentContext, and studentActions unless an error specifically requires a mathematical correction.',
    '- Supply missing mathematical data such as a function, relation, intervals, table data, scenario, or non-derivable expected response.',
    '- If an interaction-contract error is listed, correct the semantic inputProfile/answerFormat or the mathematical response itself. Do not invent a custom keyboard or renderer.',
    '- Keep source facts with the task. Do not create duplicate referenceInfo when the prompt already contains the needed givens; never put a student conclusion/answer in referenceInfo.',
    '- For Algebra I domain/range, use inequalities, finite sets, or verbal all-real-number language as the lesson requires. Do not introduce interval notation unless the teacher/source explicitly requests it.',
    '- If studentActions includes identifyQuantities, provide at least two selectable quantities with unique ids and matching correctIndependentId/correctDependentId. If the situation has no meaningful dependent quantity, remove identifyQuantities instead of inventing one.',
    '- Preserve readGraph versus constructGraph intent. Do not turn a technology/graph-analysis task into hand graph construction, and do not replace a source construction task with answer boxes.',
    '- Student-facing powers must render as mathematics. Use math delimiters/Unicode typography so students do not see raw calculator-style x^2 or 2^x prose.',
    '- Do not change TEKS merely to silence a warning; alignment review belongs in Preflight.',
    '- Use Unicode math in student-facing text.',
    '',
    ...(rules ? ['', rules, ''] : []),
    '## The V5 JSON to fix',
    '```json',
    String(rawJson || '').trim(),
    '```',
  ].join('\n');
};

/*
 * SLICING THE CONTRACT FOR A TARGETED REQUEST.
 *
 * The full contract is ~91KB. Prefixing that onto "fix the answer tolerance on
 * question 3" is worse than useless: the instruction that matters drowns in
 * twenty-two thousand characters of exam crosswalk, and a teacher pasting into
 * a chat window hits a length limit before they get to their actual question.
 *
 * But the alternative that was in place — sending no rules at all — is why
 * outside-AI repairs came back with platform-owned fields and answer formats the
 * grader cannot read. The AI was never told what legal output looks like.
 *
 * Slices are SECTIONS only. An earlier version of this also narrowed a per-type
 * recipe catalog, which PR #133 deliberately removed from the public contract:
 * naming internal renderer types taught outside AI to author plumbing instead of
 * describing the mathematics, which is the opposite of the V5 design.
 *
 * So: slice. Every slice is cut from the SAME generated string the full
 * contract is built from, by heading, which means a slice can never drift from
 * the contract, and a new question type appears in both the moment it is
 * registered. Nothing here is a second copy of the rules.
 */

const SECTION_MARK = '## ';

const splitByMark = (text, mark) => {
  const chunks = [];
  const lines = String(text || '').split('\n');
  let current = null;
  for (const line of lines) {
    if (line.startsWith(mark)) {
      if (current) chunks.push(current);
      current = { name: line.slice(mark.length).trim(), lines: [line] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) chunks.push(current);
  return chunks.map((chunk) => ({ name: chunk.name, text: chunk.lines.join('\n').trimEnd() }));
};

/** Every section heading the contract can produce, including the one only a slice carries. */
export const authoringContractSections = (options = {}) => splitByMark(
  buildAuthoringContract({ ...options, includeLiveChallenge: true }), SECTION_MARK,
).map((section) => section.name);

/**
 * A contract excerpt carrying only the named sections.
 *
 * Semantic by construction: the sections describe what a question must DO and
 * what MathMaster owns, never which internal renderer to reach for.
 */
export const buildContractSlice = ({
  sections = [],
  courseId = null,
  generatedAt = new Date(),
} = {}) => {
  const full = buildAuthoringContract({
    courseId, generatedAt, includeLiveChallenge: sections.includes(LIVE_CHALLENGE_SECTION),
  });
  const parts = splitByMark(full, SECTION_MARK);
  const byName = new Map(parts.map((part) => [part.name, part.text]));

  const wanted = [];
  for (const name of sections) {
    const text = byName.get(name);
    // A named section that no longer exists is a contract change, not something
    // to paper over: an audit test asserts every requested name resolves.
    if (text) wanted.push(text);
  }

  if (!wanted.length) return '';
  return [
    `# ${AUTHORING_INTENT_SCHEMA_NAME} — rules that apply here`,
    'An excerpt of the MathMaster authoring contract, limited to what this request needs.',
    '',
    ...wanted,
  ].join('\n\n');
};

// What each kind of outside-AI request needs to see. Named once, here, so every
// request surface asks for the same thing by name rather than each maintaining
// its own guess at what is relevant.
export const CONTRACT_SLICES = Object.freeze({
  questionRepair: Object.freeze([
    'Question authoring',
    'Common studentActions',
    'Source representation fidelity',
    'Live assignment repair boundary',
  ]),
  honorsDepth: Object.freeze([
    'Question authoring',
    'Common studentActions',
    'Honors + CCMR Practice',
    'Instructional scope and lesson depth',
    'Course TEKS',
  ]),
  gradingReview: Object.freeze([
    'Section rules',
    'Activity roles',
    'Classwork versus Practice balance and rigor',
  ]),
  publishingPackage: Object.freeze([
    'PDF / printable output',
    'Output',
  ]),
  // Questions for a timed class game (LC14): the V5 wrapper and question
  // rules, plus the round's own limits. The result is still one V5 object.
  liveChallenge: Object.freeze([
    LIVE_CHALLENGE_SECTION,
    'Required assignment shape',
    'Section rules',
    'Question authoring',
    'Common studentActions',
    'Output',
  ]),
});

import { normalizeQuestionStandards } from './questionMetadata.js';
import { getTexasStandard } from './texasStandards.js';
import { MISSING_TOOL_IDS, validateToolQuestion } from './tools/toolSchemas.js';
import { QUESTION_ENGINE_TYPES, drawnQuestionKind } from './platform/question/drawnQuestionKind.js';
import { studentQuestionVersions } from './platform/question/studentQuestionVersions.js';
import { compileAuthoringIntentV5, keyLooksLikeFiniteSet } from './platform/contract/authoringIntentV5.js';
import { flattenV5Sections, normalizeAssignmentV5, rebuildV5SectionsFromQuestions } from './platform/contract/assignmentSchemaV5.js';
import { orderedPairKey } from '../functions/shared/answerUtils.mjs';
import { parseWrittenNumber } from '../functions/shared/fractionAnswer.mjs';
import {
  familyResolutionMessage,
  isFamilyBackedQuestion,
  resolveFamilyPreviewInstance,
} from '../functions/shared/questionFamilyInstance.mjs';
import { allocateAssignmentQuestionValues } from '../functions/shared/questionValue.mjs';
import { explicitRelationGivenProducts } from './platform/contract/relationGivenProducts.js';
// A linear equation whose variable cancels opens in the relation workspace (one
// rule, shared with Pre-Flight's warning: specialCaseEquations.js).
import { specialCaseConclusion, specialCaseOnBalanceWorkspace } from './platform/contract/specialCaseEquations.js';

export const DEFAULT_ASSIGNMENT_BLUEPRINT = `{
  "schemaVersion": 5,
  "assignment": {
    "title": "Algebra I — Sample Lesson",
    "courseId": "algebra1",
    "folder": "Algebra I/Sample",
    "instructionalPurpose": "lesson",
    "gradingPurpose": "classwork"
  },
  "variantPolicy": {
    "mode": "personalized",
    "sectionModes": {
      "warmup": "shared",
      "classwork": "shared",
      "practice": "personalized",
      "dol": "shared"
    }
  },
  "outputProfiles": {
    "digital": { "enabled": true },
    "studentWorksheetPdf": { "enabled": true, "includeWorkspace": true },
    "lessonNotesPdf": { "enabled": true, "targetPages": 2 }
  },
  "sections": [
    {
      "role": "classwork",
      "title": "Classwork",
      "questions": [
        {
          "standard": "A.5A",
          "prompt": "Solve 3x + 6 = 21.",
          "studentActions": ["solveStepByStep"],
          "equation": "3x+6=21",
          "dok": 1,
          "difficultyBand": 3
        }
      ]
    }
  ]
}`;

export const MATH_BLUEPRINT_GUIDE = `MATHMASTER ASSIGNMENT V5 — CANONICAL

MathMaster accepts one assignment format: schemaVersion 5.
V4/V3/V2 packages and raw question arrays are intentionally unsupported and may be deleted.

TOP LEVEL
{
  "schemaVersion": 5,
  "assignment": {
    "title": "Functions — Lesson 1",
    "courseId": "algebra1",
    "folder": "Algebra I/Module 1/Functions",
    "instructionalPurpose": "lesson",
    "gradingPurpose": "classwork"
  },
  "variantPolicy": {
    "mode": "personalized",
    "sectionModes": {
      "warmup": "shared",
      "classwork": "shared",
      "practice": "personalized",
      "dol": "shared"
    }
  },
  "sections": [
    {
      "role": "classwork",
      "title": "Classwork",
      "questions": []
    }
  ]
}

VALID SECTION ROLES
warmup, classwork, practice, dol, quiz, test

AUTHORING RULE
Questions describe mathematical intent and studentActions. Do not author React component names, toolId, renderer type, viewport bounds, Firestore fields, attempt counters, or other platform-owned runtime state. MathMaster chooses the internal renderer.

CORE POLICY GROUPS
variantPolicy — shared/personalized/adaptive delivery and per-section modes.
differentiationPolicy — bounded rigor and adaptation rules.
supportPolicy — inherit student supports; accommodations do not silently change the standard.
toolPolicy — calculator/keyboard/tool availability.
deliveryPolicy — section access and gating.
gradingPolicy — grading behavior.
evidencePolicy — whether work contributes to grade/mastery/recommendations/analytics.
outputProfiles — digital, printable worksheet, notes PDF, future teacher key/answer key.
classroomIntegration — Google Classroom publishing intent.
provenance — content/generator/grader release metadata.
preflight — teacher review requirements.

PDF OUTPUT
The same resolved questions power digital delivery and printable student worksheets. Do not maintain a separate PDF question bank. studentWorksheetPdf is supported now. teacherWorksheetPdf and answerKeyPdf remain disabled until their dedicated key/solution renderers are finished.

DOK AND DIFFICULTY
dok is 1–4 and measures cognitive complexity.
difficultyBand is 1–5 and measures instructional difficulty.
They are not interchangeable.

CCMR
Use explicit alignments and assessmentContext for digitalSAT, ACT, TSIA2, or ASVAB content. Exam-style items must preserve the assessment's authentic language/register and allowed domain overlap.

EXPECTED ANSWERS
Generated questions must derive the expected answer from the same generator parameters that create the prompt. Do not pad accepted answers with formatting variants already handled by semantic/equivalence grading.
`;


const stripOuterCodeFence = (value, repairs) => {
  const match = value.match(
    /^```(?:json|javascript|js|python)?\s*([\s\S]*?)\s*```$/i,
  );
  if (!match) return value;
  repairs.push('removed a markdown code fence');
  return match[1].trim();
};

const findBalancedPayloadEnd = (text, startIndex) => {
  const opening = text[startIndex];
  if (opening !== '{' && opening !== '[') return -1;
  const stack = [];
  let inString = false;
  let escaped = false;

  for (let index = startIndex; index < text.length; index += 1) {
    const character = text[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') { inString = true; continue; }
    if (character === '{' || character === '[') { stack.push(character); continue; }
    if (character !== '}' && character !== ']') continue;
    const expected = character === '}' ? '{' : '[';
    if (stack[stack.length - 1] !== expected) return -1;
    stack.pop();
    if (stack.length === 0) return index;
  }
  return -1;
};

const extractJsonPayload = (value, repairs) => {
  const trimmed = value.trim();
  const isArray = trimmed.startsWith('[') && trimmed.endsWith(']');
  const isObject = trimmed.startsWith('{') && trimmed.endsWith('}');
  if (isArray || isObject) return trimmed;

  // AI assistants sometimes return executable-looking wrappers such as
  // `assignment = {...}; print(...)` or several fenced blocks after the JSON.
  // Taking everything from the first opening brace to the LAST closing brace
  // merged those unrelated blocks and created a false parse error. Stop at the
  // first balanced top-level payload instead.
  let inString = false;
  let escaped = false;
  for (let index = 0; index < trimmed.length; index += 1) {
    const character = trimmed[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') { inString = true; continue; }
    if (character !== '{' && character !== '[') continue;
    const endIndex = findBalancedPayloadEnd(trimmed, index);
    if (endIndex <= index) continue;
    repairs.push('extracted the first complete JSON payload from surrounding AI text/code');
    return trimmed.slice(index, endIndex + 1).trim();
  }

  return trimmed;
};

const replacePythonLiteralsOutsideStrings = (value, repairs) => {
  const replacements = [
    ['True', 'true'],
    ['False', 'false'],
    ['None', 'null'],
  ];
  const repairedTokens = new Set();
  let output = '';
  let inString = false;
  let escaped = false;
  let index = 0;

  while (index < value.length) {
    const character = value[index];

    if (inString) {
      output += character;
      if (escaped) {
        escaped = false;
      } else if (character === '\\') {
        escaped = true;
      } else if (character === '"') {
        inString = false;
      }
      index += 1;
      continue;
    }

    if (character === '"') {
      inString = true;
      output += character;
      index += 1;
      continue;
    }

    let replaced = false;
    for (const [pythonToken, jsonToken] of replacements) {
      if (!value.startsWith(pythonToken, index)) continue;

      const before = index > 0 ? value[index - 1] : '';
      const after = value[index + pythonToken.length] || '';
      const beforeIsWord = /[A-Za-z0-9_$]/.test(before);
      const afterIsWord = /[A-Za-z0-9_$]/.test(after);
      if (beforeIsWord || afterIsWord) continue;

      output += jsonToken;
      index += pythonToken.length;
      repairedTokens.add(`${pythonToken} → ${jsonToken}`);
      replaced = true;
      break;
    }

    if (!replaced) {
      output += character;
      index += 1;
    }
  }

  if (repairedTokens.size > 0) {
    repairs.push(`converted ${Array.from(repairedTokens).join(', ')}`);
  }
  return output;
};

const describeJsonParseError = (error, source) => {
  const positionMatch = String(error?.message || '').match(/position\s+(\d+)/i);
  if (!positionMatch) return error?.message || 'The blueprint could not be parsed.';

  const position = Number(positionMatch[1]);
  const before = source.slice(0, position);
  const line = before.split('\n').length;
  const lastLineBreak = before.lastIndexOf('\n');
  const column = position - lastLineBreak;
  return `${error.message} (line ${line}, column ${column}).`;
};


// AI assistants routinely write LaTeX inside JSON strings — "\le", "\text{or}",
// "\{", "\frac" — and a lone backslash is not a legal JSON escape. Two failure
// modes result: "\le" throws a syntax error, and "\frac" silently parses,
// because \f is the formfeed escape, corrupting the string into a control
// character followed by "rac". Both are fixed the same way: escape any
// backslash that is not already starting a valid JSON escape.
const VALID_JSON_ESCAPES = new Set(['"', '\\', '/', 'b', 'f', 'n', 'r', 't', 'u']);

// \f, \b and \t are legal JSON escapes — formfeed, backspace, tab — that are
// also the opening of common LaTeX commands, so those three letters are the
// only genuinely ambiguous ones. Guessing from "a letter follows" is too blunt:
// it would mangle the legitimate tab in "two\tafter". Instead the whole command
// name is matched, since a LaTeX command ends at the first non-letter.
// \n and \r are not ambiguous in practice and are always left alone: a real
// line break inside a prompt is common, and \neq / \rightarrow are rare enough
// that breaking line breaks to catch them would be a bad trade.
const AMBIGUOUS_LATEX_COMMANDS = new Set([
  // f
  'frac', 'floor', 'forall', 'fbox', 'fill',
  // b
  'begin', 'bar', 'binom', 'bmod', 'boxed', 'bullet', 'bigcup', 'bigcap',
  'bigcirc', 'bold', 'boldsymbol', 'brace', 'bracket', 'because', 'bmatrix',
  // t
  'text', 'textbf', 'textit', 'textrm', 'times', 'theta', 'to', 'triangle',
  'tan', 'tfrac', 'top', 'tilde', 'therefore', 'tbinom',
]);

const startsAmbiguousLatexCommand = (text, backslashIndex) => {
  const next = text[backslashIndex + 1];
  if (next !== 'f' && next !== 'b' && next !== 't') return false;
  const command = (text.slice(backslashIndex + 1).match(/^[a-zA-Z]+/) || [''])[0];
  return AMBIGUOUS_LATEX_COMMANDS.has(command.toLowerCase());
};

// Only touches the inside of string literals, so structural characters are safe.
const escapeStrayBackslashesInStrings = (text, repairs) => {
  let out = '';
  let inString = false;
  let fixed = 0;

  for (let i = 0; i < text.length; i += 1) {
    const character = text[i];

    if (!inString) {
      if (character === '"') inString = true;
      out += character;
      continue;
    }

    if (character === '"') { inString = false; out += character; continue; }

    if (character !== '\\') { out += character; continue; }

    const next = text[i + 1];
    // A real \uXXXX needs four hex digits; anything else claiming to be one is
    // a LaTeX command such as \underline.
    const isUnicodeEscape = next === 'u' && /^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6));
    const isValid = next !== undefined && VALID_JSON_ESCAPES.has(next) && (next !== 'u' || isUnicodeEscape);

    if (isValid && !startsAmbiguousLatexCommand(text, i)) {
      out += character + next;
      i += 1;
      continue;
    }

    out += '\\\\';
    fixed += 1;
  }

  if (fixed) {
    repairs.push(`escaped ${fixed} LaTeX backslash${fixed === 1 ? '' : 'es'} inside strings`);
  }
  return out;
};

// Intake is an AUTHORING COMPILER, not a strict transcription test. External
// AIs should be allowed to express mathematically clear intent in a few common
// aliases; MathMaster normalizes that intent into the exact internal renderer
// contract before validation/storage. Only deterministic, meaning-preserving
// repairs belong here.
const normalizeStaticFunctionSpec = (spec, repairs, label) => {
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) return spec;
  const next = { ...spec };
  if (String(next.type || '').toLowerCase() === 'linear') {
    next.type = 'line';
    repairs.push(`${label} function type linear → line`);
  }
  return next;
};

const normalizeGraphObject = (graph, repairs, label) => {
  if (!graph || typeof graph !== 'object' || Array.isArray(graph)) return graph;
  const next = { ...graph };
  if (Array.isArray(next.functions)) {
    next.functions = next.functions.map((spec, index) => normalizeStaticFunctionSpec(spec, repairs, `${label}.functions[${index}]`));
  }
  if (next.functionSpec && !next.functions) {
    next.functions = [normalizeStaticFunctionSpec(next.functionSpec, repairs, `${label}.functionSpec`)];
    delete next.functionSpec;
    repairs.push(`wrapped ${label}.functionSpec as a drawable graph function`);
  }
  return next;
};

const normalizeGraphChoices = (items, repairs, label) => (Array.isArray(items) ? items : []).map((item, index) => {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
  if (item.graph && typeof item.graph === 'object' && !Array.isArray(item.graph)) {
    return { ...item, graph: normalizeGraphObject(item.graph, repairs, `${label}[${index}].graph`) };
  }

  const graphKeys = ['xMin', 'xMax', 'yMin', 'yMax', 'xStep', 'yStep', 'functions', 'points', 'segments', 'line', 'm', 'b', 'functionSpec', 'axisDisplay', 'xAxisLabel', 'xAxisUnit', 'yAxisLabel', 'yAxisUnit'];
  const graph = {};
  let moved = 0;
  graphKeys.forEach((key) => {
    if (!Object.prototype.hasOwnProperty.call(item, key)) return;
    graph[key] = item[key];
    moved += 1;
  });
  if (!moved) return item;
  const next = { ...item };
  graphKeys.forEach((key) => delete next[key]);
  next.graph = normalizeGraphObject(graph, repairs, `${label}[${index}].graph`);
  repairs.push(`nested ${label}[${index}] graph fields under .graph`);
  return next;
});

const normalizeAnalysisRequests = (requests, repairs, label) => {
  if (!Array.isArray(requests)) return requests;
  const seen = new Map();
  let added = 0;
  const normalized = requests.map((request) => {
    if (!request || typeof request !== 'object' || Array.isArray(request) || request.id) return request;
    const base = String(request.feature || request.kind || 'part').replace(/[^A-Za-z0-9_-]+/g, '-') || 'part';
    const count = (seen.get(base) || 0) + 1;
    seen.set(base, count);
    added += 1;
    return { ...request, id: count === 1 ? base : `${base}-${count}` };
  });
  if (added) repairs.push(`generated ${added} missing analysis request id${added === 1 ? '' : 's'} in ${label}`);
  return normalized;
};

const inferAuthoringQuestionType = (question = {}) => {
  if (Array.isArray(question.intervals)) return 'intervalNumberLine';
  if (Array.isArray(question.pairs)) return 'relationMapping';
  if (question.sequence && typeof question.sequence === 'object') return 'sequenceExplorer';
  if (Array.isArray(question.sets)) return 'representationMatch';
  if (Array.isArray(question.quantities) && (question.scenario || question.correctIndependentId || question.correctDependentId)) return 'relationshipModel';
  if (Array.isArray(question.scenarios) && Array.isArray(question.graphs) && question.correctMatches) return 'graphScenarioMatch';
  if (Array.isArray(question.graphs) && Array.isArray(question.fields)) return 'graphComparison';
  if (Array.isArray(question.analysisRequests) && question.functionSpec) return 'graphAnalysis';
  if (question.table?.answers && Array.isArray(question.table?.columns) && Array.isArray(question.table?.rows)) return 'table';
  if (Array.isArray(question.answerFields)) return 'multiAnswer';
  if (Array.isArray(question.equations) || Array.isArray(question.equationsLatex)) return 'system';
  if (question.solveFor && question.answer != null) return 'literal';
  return null;
};


const inferBinaryChoiceOptions = (field = {}) => {
  const label = String(field.label || field.prompt || '').toLowerCase();
  const answer = String(field.answer ?? field.acceptedAnswers?.[0] ?? '').trim().toLowerCase();
  const patterns = [
    { options: ['yes', 'no'], pattern: /yes\s*(?:\/|or)\s*no|no\s*(?:\/|or)\s*yes/ },
    { options: ['true', 'false'], pattern: /true\s*(?:\/|or)\s*false|false\s*(?:\/|or)\s*true/ },
    { options: ['discrete', 'continuous'], pattern: /discrete\s*(?:\/|or)\s*continuous|continuous\s*(?:\/|or)\s*discrete/ },
    { options: ['finite', 'infinite'], pattern: /finite\s*(?:\/|or)\s*infinite|infinite\s*(?:\/|or)\s*finite/ },
  ];
  return patterns.find((entry) => entry.pattern.test(label) && entry.options.includes(answer))?.options || null;
};

// Firestore does not allow an array to contain another array directly. The
// authoring compiler accepts the natural [[x,y], ...] notation and stores the
// Firestore-safe {x,y} shape. The same pass also absorbs common AI aliases so
// they never trigger a round trip merely because the renderer uses a different
// internal field name.
const normalizeQuestionStorageShapes = (questions, repairs = []) => (Array.isArray(questions) ? questions : []).map((question, index) => {
  if (!question || typeof question !== 'object' || Array.isArray(question)) return question;
  let next = { ...question };
  const label = `Question ${index + 1}`;
  if (!next.toolId && !next.type) {
    const inferredType = inferAuthoringQuestionType(next);
    if (inferredType) {
      next.type = inferredType;
      repairs.push(`inferred ${label} type as ${inferredType} from its mathematical structure`);
    }
  }
  const type = next.toolId || next.type;

  // Standards are mathematical intent, but the verbose internal alignment
  // object should not be an AI-authoring burden. Accept concise authoring
  // shorthands and compile them into the canonical alignment array. Never
  // inherit one assignment-level standard across every question: primary
  // alignment remains question-specific.
  if (!Array.isArray(next.alignments) || next.alignments.length === 0) {
    // `standard` is not exclusively a standards field. `graphing2` in
    // standardForm mode carries `standard: { A, B, C }` — the coefficients of
    // Ax + By = C — and reading that as a TEKS code stringified the object into
    // an alignment of "[object Object]" and then DELETED the coefficients, so
    // the question arrived at the student with no equation and reported mastery
    // against a standard that does not exist.
    //
    // Only a string shaped like a standards code is treated as the shorthand,
    // and only the key it actually came from is consumed.
    const looksLikeStandardCode = (value) => typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9.\-_]*$/.test(value.trim());
    const fromKey = looksLikeStandardCode(next.primaryStandard)
      ? 'primaryStandard'
      : looksLikeStandardCode(next.standard) ? 'standard' : null;
    const primaryStandard = fromKey ? String(next[fromKey]).trim() : '';
    const secondaryStandards = Array.isArray(next.secondaryStandards) ? next.secondaryStandards : [];
    const prerequisiteStandards = Array.isArray(next.prerequisiteStandards) ? next.prerequisiteStandards : [];
    if (primaryStandard) {
      next.alignments = [
        { framework: 'teks', code: primaryStandard, role: 'primary', evidenceLevel: next.evidenceLevel || 'assessed' },
        ...secondaryStandards.filter(Boolean).map((code) => ({ framework: 'teks', code: String(code), role: 'secondary', evidenceLevel: 'practiced' })),
        ...prerequisiteStandards.filter(Boolean).map((code) => ({ framework: 'teks', code: String(code), role: 'prerequisite', evidenceLevel: 'practiced' })),
      ];
      delete next[fromKey];
      delete next.secondaryStandards;
      delete next.prerequisiteStandards;
      delete next.evidenceLevel;
      repairs.push(`compiled ${label} standard shorthand into alignments`);
    }
  }

  if (type === 'relationMapping' && Array.isArray(next.pairs)) {
    let converted = 0;
    const pairs = next.pairs.map((pair) => {
      if (!Array.isArray(pair) || pair.length !== 2) return pair;
      converted += 1;
      return { x: pair[0], y: pair[1] };
    });
    if (converted) {
      next.pairs = pairs;
      repairs.push(`converted ${label} relationMapping [x, y] pairs to Firestore-safe {x, y} objects`);
    }
  }

  // An ordered pair keyed as text, '(2,3)', is the point [2, 3]: every grader
  // and reader of the key takes the array (answerUtils.orderedPairKey). This
  // runs for a portable export too, which the V5 compile never sees. A key
  // that is not a pair is left as written for Pre-Flight to refuse.
  if (type === 'orderedPair') {
    ['answer', 'solution'].forEach((key) => {
      if (typeof next[key] !== 'string') return;
      const pair = orderedPairKey(next[key]);
      if (!pair) return;
      next[key] = pair;
      repairs.push(`stored ${label} ordered-pair ${key} "${question[key]}" as the point [${pair.join(', ')}]`);
    });
  }

  // AI-facing authoring uses the ordinary words equation/equations. The older
  // renderer field names remain internal compatibility details.
  if (!next.equationLatex && typeof next.equation === 'string' && ['algebra', 'stepAlgebra', 'literal'].includes(type)) {
    next.equationLatex = next.equation;
    delete next.equation;
    repairs.push(`mapped ${label}.equation to the internal equation field`);
  }
  const specialCase = type === 'stepAlgebra' ? specialCaseOnBalanceWorkspace(next) : null;
  if (specialCase) {
    next.relationWorkspace = true;
    repairs.push(`opened ${label} in the relation workspace, where a student can conclude "${specialCaseConclusion(specialCase)}"; on the balance workspace its equation could never be finished. Give the one-solution equations beside it "relationWorkspace": true as well, so the workspace does not tell students which equations are the special cases`);
  }
  // An authored x(x - 5) is a product, but the relation workspace's parser
  // reads a function named x, and no work on the equation could be checked
  // (platform/contract/relationGivenProducts.js). Written with its
  // multiplication sign, once the item's workspace is decided.
  const products = explicitRelationGivenProducts(next);
  if (products.changes.length) {
    next = products.question;
    repairs.push(`wrote the multiplication in ${label}'s equation (${products.changes.map((change) => `${change.before} → ${change.after}`).join('; ')}): on the Step Algebra workspace ${products.variable} straight before a bracket would be read as a function named ${products.variable}, so no student work on it could be checked`);
  }
  if (!next.equationsLatex && Array.isArray(next.equations) && type === 'system') {
    next.equationsLatex = next.equations;
    delete next.equations;
    repairs.push(`mapped ${label}.equations to the internal system equation field`);
  }

  if (type === 'intervalNumberLine' && Array.isArray(next.ask) && next.ask.includes('notation')) {
    next.ask = next.ask.map((part) => part === 'notation' ? 'interval' : part);
    repairs.push(`normalized ${label} intervalNumberLine ask notation → interval`);
  }

  if (Array.isArray(next.analysisRequests)) {
    next.analysisRequests = normalizeAnalysisRequests(next.analysisRequests, repairs, `${label}.analysisRequests`);
  }

  if (next.graph && typeof next.graph === 'object' && !Array.isArray(next.graph)) {
    next.graph = normalizeGraphObject(next.graph, repairs, `${label}.graph`);
  }
  if (['graphScenarioMatch', 'graphComparison'].includes(type) && Array.isArray(next.graphs)) {
    next.graphs = normalizeGraphChoices(next.graphs, repairs, `${label}.graphs`);
  }
  if (Array.isArray(next.scenarios)) {
    let scenarioAliases = 0;
    next.scenarios = next.scenarios.map((scenario) => {
      if (!scenario || typeof scenario !== 'object' || Array.isArray(scenario) || scenario.description) return scenario;
      const description = scenario.text || scenario.prompt || scenario.scenario;
      if (!description) return scenario;
      const normalized = { ...scenario, description };
      delete normalized.text;
      scenarioAliases += 1;
      return normalized;
    });
    if (scenarioAliases) repairs.push(`normalized ${scenarioAliases} scenario description alias${scenarioAliases === 1 ? '' : 'es'} in ${label}`);
  }

  // If an author supplies explicit options, the student should get a selector.
  // Requiring the AI to also remember the renderer-only `type: choice` switch
  // creates needless magic-word grading failures.
  ['answerFields', 'fields'].forEach((key) => {
    if (!Array.isArray(next[key])) return;
    let promoted = 0;
    let setFields = 0;
    next[key] = next[key].map((field) => {
      if (!field || typeof field !== 'object' || Array.isArray(field)) return field;
      let normalizedField = field;
      if (!normalizedField.type && Array.isArray(normalizedField.options) && normalizedField.options.length) {
        promoted += 1;
        normalizedField = { ...normalizedField, type: 'choice' };
      }
      if (!normalizedField.type) {
        const inferredOptions = inferBinaryChoiceOptions(normalizedField);
        if (inferredOptions) {
          promoted += 1;
          // Marked as MathMaster's options, so the screen adds its
          // distractors to them (GR12; choiceOptions.js).
          normalizedField = { ...normalizedField, type: 'choice', options: inferredOptions, optionsInferred: true };
        }
      }
      if (!normalizedField.type) {
        const accepted = Array.isArray(normalizedField.acceptedAnswers) && normalizedField.acceptedAnswers.length
          ? normalizedField.acceptedAnswers
          : normalizedField.answer !== undefined
            ? [normalizedField.answer]
            : [];
        // A Question Family key such as '{{k}}' is a number, not a roster set.
        if (accepted.some(keyLooksLikeFiniteSet)) {
          setFields += 1;
          normalizedField = { ...normalizedField, type: 'set', toolProfile: normalizedField.toolProfile || 'set' };
        }
      }
      return normalizedField;
    });
    if (promoted) repairs.push(`promoted ${promoted} ${label} ${key} option field${promoted === 1 ? '' : 's'} to student choice controls`);
    if (setFields) repairs.push(`recognized ${setFields} ${label} ${key} field${setFields === 1 ? '' : 's'} as finite-set notation and enabled semantic set grading`);
  });

  return next;
});

export const parseAssignmentBlueprintText = (rawValue) => {
  const repairs = [];
  let normalizedText = String(rawValue ?? '')
    .replace(/^\uFEFF/, '')
    .trim();

  if (!normalizedText) {
    throw new Error('Assignment V5 JSON is empty. Paste one schemaVersion 5 assignment object.');
  }

  normalizedText = stripOuterCodeFence(normalizedText, repairs);
  normalizedText = extractJsonPayload(normalizedText, repairs);
  normalizedText = replacePythonLiteralsOutsideStrings(normalizedText, repairs);

  // Runs whether or not the text parses: "\\le" throws, but "\\frac" parses into
  // a formfeed and silently corrupts the prompt, so both need the same pass.
  normalizedText = escapeStrayBackslashesInStrings(normalizedText, repairs);

  try {
    const source = JSON.parse(normalizedText);
    if (Array.isArray(source)) {
      throw new Error('Assignment V5 does not accept raw question arrays. Create one schemaVersion 5 object with sections[].');
    }
    if (!source || typeof source !== 'object') {
      throw new Error('Assignment V5 must be one JSON object.');
    }
    const sourceSchemaVersion = Number(source.schemaVersion) || null;
    if (sourceSchemaVersion !== 5) {
      throw new Error(`Assignment V5 is the only supported assignment format. Received schemaVersion ${sourceSchemaVersion ?? 'missing'}; V4 and earlier test assignments may be discarded.`);
    }

    const claimsCanonicalPortableExport = source?.portableContract?.kind === 'mathmasterCanonicalAssignmentV5'
      && Number(source?.portableContract?.version) === 1;
    const sourceQuestions = flattenV5Sections(normalizeAssignmentV5(source));
    const hasCanonicalQuestionContracts = sourceQuestions.length > 0
      && sourceQuestions.every((question) => Boolean(question?.toolId || question?.type));
    const isCanonicalPortableExport = claimsCanonicalPortableExport && hasCanonicalQuestionContracts;

    // MathMaster self-exports contain the already-compiled renderer contract.
    // They must never be fed back through the authoring-intent compiler: doing
    // that once collapsed composed workflow questions into legacy defaults.
    //
    // The marker is not enough by itself. External authoring JSON can
    // accidentally copy portableContract while still containing semantic
    // studentActions with no renderer type. Trusting that marker skipped the
    // compiler, let Preflight review non-canonical questions, and then failed
    // only when Create ran the runtime type check. Treat a false marker as
    // ordinary authoring intent and compile it safely.
    let compileSource = source;
    if (claimsCanonicalPortableExport && !hasCanonicalQuestionContracts) {
      compileSource = { ...source };
      delete compileSource.portableContract;
      repairs.push('ignored an invalid canonical portableContract marker because one or more questions still require authoring-intent compilation');
    }
    const compiledV5 = isCanonicalPortableExport ? null : compileAuthoringIntentV5(compileSource);
    // A portable export is not recompiled, but importing it still CREATES an
    // assignment, so a question without a grade value gets one exactly as a
    // compiled question does. A value the export carries is kept unchanged.
    const parsed = isCanonicalPortableExport
      ? allocateAssignmentQuestionValues(normalizeAssignmentV5(source))
      : compiledV5.package;
    if (isCanonicalPortableExport) {
      repairs.push('preserved MathMaster canonical V5 renderer contracts from a portable export');
    } else {
      repairs.push(...compiledV5.repairs);
    }

    // Storage-shape normalization must update the canonical V5 object that
    // Assignment Review carries forward, not only the temporary flattened
    // question list. Otherwise deterministic repairs such as relationMapping
    // [[x, y], ...] -> [{x, y}, ...] disappear before the Firestore write.
    const normalizedQuestions = normalizeQuestionStorageShapes(flattenV5Sections(parsed), repairs)
      .map(({ sectionTitle: _sectionTitle, ...question }) => question);
    if (normalizedQuestions.length === 0) {
      throw new Error('Assignment V5 contains no questions.');
    }
    const storageSafeAssignmentV5 = {
      ...parsed,
      sections: rebuildV5SectionsFromQuestions(parsed, normalizedQuestions),
    };
    const questions = flattenV5Sections(storageSafeAssignmentV5);

    return {
      assignmentV5: storageSafeAssignmentV5,
      questions,
      sourceSchemaVersion: 5,
      normalizedText: JSON.stringify(storageSafeAssignmentV5, null, 2),
      repairs,
      warnings: compiledV5?.warnings || [],
    };
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    const detail = describeJsonParseError(error, normalizedText);
    throw new Error(
      `${detail} Paste one valid MathMaster Assignment V5 JSON object. JSON uses lowercase true, false, and null.`,
    );
  }
};

/** Each question of an assignment, by the name Assignment Review gives it. */
export const questionNamesOf = (assignment) => {
  const names = new Map();
  (Array.isArray(assignment?.sections) ? assignment.sections : []).forEach((section) => {
    (Array.isArray(section?.questions) ? section.questions : []).forEach((question) => {
      const where = String(section.title || section.role || '').trim();
      names.set(question, `Question ${names.size + 1}${where ? ` (${where})` : ''}`);
    });
  });
  return names;
};

/**
 * Refuses what the database cannot hold: a list directly inside a list, or an
 * empty place in a list. The teacher reads which question and what to do; where
 * in the question it is goes in the error's cause, for the console. Outside a
 * question nothing is added, because a key there can be a student's ID.
 */
export const assertFirestoreSafeAssignmentPayload = (value, { thenDo = 'create' } = {}) => {
  const names = questionNamesOf(value);
  const refuse = (name, place) => {
    const said = `${name || 'This assignment'} cannot be saved: part of it is written in a way MathMaster cannot store.`;
    if (!name) throw new Error(said);
    throw new Error(`${said} Replace that question, then ${thenDo} again.`, { cause: new Error(`A list inside a list, or an empty place in a list, at ${place}`) });
  };
  const visit = (current, path = '', name = '') => {
    if (Array.isArray(current)) {
      current.forEach((item, index) => {
        const question = names.get(item);
        const place = question ? 'question' : `${path}[${index}]`;
        if (Array.isArray(item) || item === undefined) refuse(name, place);
        visit(item, place, question || name);
      });
      return;
    }
    if (!current || typeof current !== 'object') return;
    Object.entries(current).forEach(([key, item]) => visit(item, `${path}.${key}`, name));
  };
  visit(value);
  return value;
};

/**
 * The same content without its empty fields. Firestore refuses a document with
 * an undefined value anywhere in it; to every reader a field that is undefined
 * and one that is not there are the same, and review judged it as not there.
 * Dates and Firestore's own values are kept as they are. An empty place in a
 * list is left for assertFirestoreSafeAssignmentPayload to refuse: taking it
 * out would move the items after it.
 */
export const withoutEmptyFields = (value) => {
  if (Array.isArray(value)) return value.map(withoutEmptyFields);
  const prototype = value && typeof value === 'object' ? Object.getPrototypeOf(value) : undefined;
  if (prototype !== Object.prototype && prototype !== null) return value;
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined).map(([key, item]) => [key, withoutEmptyFields(item)]));
};

// The single list of what a question may be. The authoring contract shown to an
// AI is generated from this, so a newly registered tool becomes authorable
// without anyone editing a help document.
export const CORE_QUESTION_TYPES = Object.freeze([
  'algebra', 'fraction', 'numberLine', 'graphing', 'functionGraph',
  'functionInvestigation', 'graphAnalysis', 'stepAlgebra', 'literal',
  'system', 'table', 'orderedPair', 'multiAnswer', 'relationshipModel',
  'graphScenarioMatch', 'graphComparison', 'graphStory', 'contextInterpretation',
  'modelingLab',
  // COMPOSED TYPES. These name a workflow rather than a renderer, so they have
  // no entry in the tool registry and none in the type catalogue — a composed
  // question is validated by its stages. `functionCharacteristics` compiled and
  // rendered for months while this list still rejected it, because nothing had
  // ever run a compiled one back through the assignment validator.
  'functionCharacteristics', 'figureMatch', 'graphChoicePreview',
]);

export const SUPPORTED_QUESTION_TYPES = Object.freeze([...CORE_QUESTION_TYPES, ...MISSING_TOOL_IDS]);

// The composed types above: the student app draws them only as the steps of a
// workflow, never by their name.
const WORKFLOW_ONLY_TYPES = Object.freeze(CORE_QUESTION_TYPES.filter((type) => !QUESTION_ENGINE_TYPES.includes(type)));

const shownName = (value) => (typeof value === 'string' ? value : JSON.stringify(value));

/*
 * A supported name is not yet a question a student can be shown. The student
 * app draws a question by the rule in drawnQuestionKind.js (its workflow, else
 * the registry tool its toolId and then its type names, else QuestionEngine's
 * own module for its type), and a question it draws nothing for shows the
 * panel "This question could not be displayed". The name check above judges
 * `toolId || type`, so a core type in toolId over a type the app does not draw
 * ({ type: 'freeResponse', toolId: 'multiAnswer' }) passed it and reached
 * students as that panel. `which` names the version a student is given: a
 * family's generated version, or one of the question's variants.
 */
const undrawnQuestionMessage = (label, question, which) => {
  const { type, toolId } = question || {};
  const panel = `students${which.startsWith(' in its variant') ? ' given that variant' : ''} would see "This question could not be displayed" instead of a question`;
  if (WORKFLOW_ONLY_TYPES.includes(type)) {
    return `${label} has type ${type}${toolId ? ` and toolId ${shownName(toolId)}` : ''}${which} and no workflow: MathMaster draws ${type} only as the steps of a workflow, so ${panel}. Give it a workflow, or a recipe that builds one.`;
  }
  const given = (value) => value !== undefined && value !== null && value !== '';
  const fix = QUESTION_ENGINE_TYPES.includes(toolId) ? `Use type ${toolId}.` : 'Use a type MathMaster draws.';
  // A version is judged without the name check (a variant need not name a
  // toolId), so a type can be given alone.
  if (!given(toolId)) {
    const named = given(type) ? `type ${shownName(type)}` : 'no type';
    const why = given(type) ? `${shownName(type)} is not a type MathMaster draws` : 'MathMaster draws a question by its type';
    return `${label} has ${named}${which}: ${why}, so ${panel}. ${fix}`;
  }
  const named = given(type) ? `type ${shownName(type)} and toolId ${shownName(toolId)}` : `toolId ${shownName(toolId)} and no type`;
  const why = given(type) ? `${shownName(type)} is not a type it draws` : 'this question has none';
  return `${label} has ${named}${which}: MathMaster draws a question by its type unless its toolId names an interactive tool, and ${why}, so ${panel}. ${fix}`;
};

// The checks one tool or one question type has, on one version a student is
// given (`which` names it). The modeling lab is read from `lab`, which for the
// stored question is the authored slot, as it always was.
const typeChecks = ({ label, name, version, which, lab = version, labWhich = which }) => {
  if (MISSING_TOOL_IDS.includes(name)) {
    const toolValidation = validateToolQuestion({ ...version, toolId: name });
    if (!toolValidation.isValid) {
      throw new Error(`${label} (${name}) is invalid${which}: ${toolValidation.errors.join(' | ')}`);
    }
  }
  // A fraction answer is graded as one written number, so an answer key
  // that is not one ("three quarters", "3:4", "x/4") could never be matched.
  // A fraction question with no answer is a drill and stays valid. A family
  // slot's key is a template ("{{n}}/{{d}}"): the key it generates is judged.
  if (name === 'fraction') {
    const answerKey = version.answer;
    const hasAnswer = answerKey !== undefined && answerKey !== null && String(answerKey).trim() !== '';
    if (hasAnswer && !parseWrittenNumber(answerKey)) {
      const shown = typeof answerKey === 'string' ? answerKey : JSON.stringify(answerKey);
      throw new Error(`${label} fraction answer "${shown}"${which} is not a number MathMaster can grade (write it like 3/4).`);
    }
  }
  if (name === 'modelingLab') {
    if (!lab.labDefinition || typeof lab.labDefinition !== 'object') throw new Error(`${label} modelingLab is missing labDefinition${labWhich}.`);
    const labDok = Number(lab.labDefinition.dokLevel ?? lab.dok ?? 3);
    if (![3, 4].includes(labDok)) throw new Error(`${label} modelingLab DOK must be 3 or 4${labWhich}.`);
    if (!Array.isArray(lab.labDefinition.parameters) || lab.labDefinition.parameters.length === 0) throw new Error(`${label} modelingLab requires at least one parameter${labWhich}.`);
  }
};

export const validateAssignmentQuestions = (questions, options = {}) => {
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error('JSON must be a non-empty array of questions.');
  }

  const supportedTypes = new Set(SUPPORTED_QUESTION_TYPES);
  // Pre-Flight passes `deliveredOnly`: a question the teacher excluded is kept
  // for history and never delivered, so it is not judged as a deliverable
  // question. Every other caller judges every question, as before. Labels keep
  // each question's stored position either way.
  const deliveredOnly = options?.deliveredOnly === true;

  questions.forEach((question, index) => {
    if (deliveredOnly && question?.teacherExcluded === true) return;
    // A Question Family slot is a TEMPLATE: "{{m}}" is not a slope, and a rich
    // tool's schema rightly refuses a board whose line cannot be derived. The
    // renderer contract is judged on the question a student is generated —
    // the same preview semantic validation judges — and a slot that cannot
    // generate at all is refused here rather than validated as a template.
    // The authored metadata checks below still read the slot itself.
    let rendered = question;
    if (isFamilyBackedQuestion(question)) {
      const preview = resolveFamilyPreviewInstance(question);
      if (preview.error) throw new Error(familyResolutionMessage(`Question ${index + 1}`, preview));
      rendered = preview.question;
    }
    const questionType = rendered?.toolId || rendered?.type;
    if (!questionType) throw new Error(`Question ${index + 1} is missing a type/toolId.`);
    if (!supportedTypes.has(questionType)) {
      throw new Error(`Question ${index + 1} uses unsupported type ${questionType}.`);
    }
    const label = `Question ${index + 1}`;
    const which = rendered === question ? '' : ' in its generated version';
    // What the student app draws, for every version of the question a student
    // can be given (studentQuestionVersions.js): the stored question repaired
    // as the student player repairs it, then each of its variants, every
    // version of a variant family, or a family slot's generated preview. One
    // version that draws nothing is a student who sees the panel.
    const { versions, error: versionsError } = studentQuestionVersions(question);
    if (versionsError) throw new Error(familyResolutionMessage(label, versionsError));
    const drawnVersions = versions.map(({ question: version, which: versionWhich }) => {
      const drawn = drawnQuestionKind(version);
      if (!drawn) throw new Error(undrawnQuestionMessage(label, version, versionWhich));
      return { version, versionWhich, name: drawn.toolId || drawn.type || null };
    });
    // The checks a tool or a type has are run for the name above, as they
    // always were, and for the tool or type each version draws, where it is
    // another: a registry tool's type behind a core toolId opens that tool,
    // and a variant that draws another tool is judged as that tool.
    typeChecks({ label, name: questionType, version: rendered, which, lab: question, labWhich: '' });
    drawnVersions.forEach(({ version, versionWhich, name }) => {
      if (!name || (version === rendered && name === questionType)) return;
      typeChecks({ label, name, version, which: versionWhich });
    });
    const rawDok = question?.complexity?.level ?? question?.complexity?.dok ?? question?.standards?.dok ?? question?.dok;
    if (rawDok !== undefined && rawDok !== null && rawDok !== '' && (!Number.isInteger(Number(rawDok)) || Number(rawDok) < 1 || Number(rawDok) > 4)) {
      throw new Error(`Question ${index + 1} has invalid DOK ${rawDok}. Use an integer from 1 through 4.`);
    }
    const rawBand = question?.difficulty?.generatorBand ?? question?.difficulty?.band ?? question?.difficultyBand ?? question?.generatorBand;
    if (rawBand !== undefined && rawBand !== null && rawBand !== '' && (!Number.isInteger(Number(rawBand)) || Number(rawBand) < 1 || Number(rawBand) > 5)) {
      throw new Error(`Question ${index + 1} has invalid difficulty band ${rawBand}. Use an integer from 1 through 5.`);
    }
    if (question?.evidenceWeight !== undefined && (!Number.isFinite(Number(question.evidenceWeight)) || Number(question.evidenceWeight) < 0 || Number(question.evidenceWeight) > 2)) {
      throw new Error(`Question ${index + 1} has invalid evidenceWeight. Use a number from 0 through 2.`);
    }
    if (question?.differentiation?.mode && !['off', 'recommend', 'auto'].includes(question.differentiation.mode)) {
      throw new Error(`Question ${index + 1} has invalid differentiation mode. Use off, recommend, or auto.`);
    }
    if (question?.standards) {
      const standards = normalizeQuestionStandards(question);
      [...standards.primary, ...standards.secondary, ...standards.prerequisite].forEach((entry) => {
        if (!getTexasStandard(entry.code)) {
          throw new Error(`Question ${index + 1} references TEKS ${entry.code}, which is not in a loaded Texas Math registry.`);
        }
      });
    }
  });

  return questions;
};

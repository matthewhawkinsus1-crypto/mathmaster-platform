// WHAT THE QUESTION ASKS FOR, AND WHETHER A VERDICT IS A FINDING.
//
// A verdict is UNEXPECTED when the grader refuses an answer that is the same
// mathematics as the key (sameMath) or accepts one that is not. It is a
// FINDING only when the question's own words do not rule that answer out.
// Each finding is put in one of three classes, and the words that decided it
// are kept (`because`) so a teacher can check the call:
//
//   probable fault     the prompt asks for nothing that excludes the answer
//   teacher            reasonable teachers could differ (e.g. a model asked for,
//                      and the student wrote an equivalent but rearranged one)
//   intended           the prompt rules the answer out; listed, not counted
//
// This is a reading of English with regular expressions. It is written to
// under-call: when unsure it says "teacher", never "probable fault".

const text = (value) => String(value ?? '');

const stringsWithin = (value, found = [], depth = 0) => {
  if (found.length >= 200 || depth > 5 || value == null) return found;
  if (typeof value === 'string') found.push(value);
  else if (Array.isArray(value)) value.forEach((entry) => stringsWithin(entry, found, depth + 1));
  else if (typeof value === 'object') Object.values(value).forEach((entry) => stringsWithin(entry, found, depth + 1));
  return found;
};

/** The words a student reads: prompt, stimulus, context, the field's label. */
export const wordsOf = (question = {}, field = {}) => [
  text(question.prompt), text(question.stem), text(question.instructions), text(question.heading),
  ...stringsWithin(question.context), ...stringsWithin(question.stimulus),
  text(field.label), text(field.prompt), text(field.placeholder), text(field.responseHint),
].filter(Boolean).join(' \u2016 ');

const plain = (words) => words.replace(/\\\(|\\\)|\$|\\text\{([^}]*)\}/g, (m, t) => t ?? ' ');

/** Does the student's text name this letter as a variable? */
export const letterNamed = (words, letter) => {
  const w = plain(words);
  if (!letter) return false;
  // "a" and "I" are English words: only a mathematical use names them.
  if (/^[aA]$/.test(letter)) {
    return new RegExp(`(let|where|variable|use|using|with|for|represent|=)\\s*${letter}\\b|\\b${letter}\\s*(=|represents|be|stands|[\\^*/+\\-)<>≤≥])|[0-9(+\\-*/^]\\s*${letter}\\b`).test(w);
  }
  // x and y on a coordinate plane are the axes, not a choice.
  if (/^[xy]$/.test(letter) && /\bline\b|\bgraph|\bpoint\b|\bplane\b|\baxis\b|\bslope\b|\bintercept|\(\s*-?[\d.−]+\s*,\s*-?[\d.−]+\s*\)/i.test(w)) return true;
  return new RegExp(`(?<![A-Za-z\\\\])${letter}(?![A-Za-z])`).test(w);
};

export const asks = (words) => {
  const w = plain(words).toLowerCase();
  return {
    model: /\b(write|model|represent|express|translate|which)\b[^.?]*\b(equation|inequality|expression)\b|\b(equation|inequality)\b[^.?]*\b(model|represent)/.test(w),
    solve: /\bsolve\b|\bsolution\b|\bwhat (value|number)\b|\bfind (the value|x|n)\b/.test(w),
    noSolve: /\bdo not solve\b|\bdon't solve\b|\bwithout solving\b/.test(w),
    evaluate: /\bevaluate\b|\bvalue of\b|\bsimplify\b|\bcompute\b|\bcalculate\b|\bhow (many|much)\b|\bproduct\b|\bresult\b|\bwhat is\b/.test(w),
    unevaluated: /\bprime factori[sz]ation\b|\bexponent(ial)? (form|notation)\b|\busing exponents\b|\bas a power\b|\bexpression\b|\bfactor(ed)?\b|\bwithout evaluating\b|\brepeated multiplication\b|\bin (expanded|factored) form\b/.test(w),
    factor: /\bfactor(s|ed|ing|ise|ize|ization)?\b/.test(w.replace(/\bscale factors?\b|\b(greatest )?common (monomial )?factors?\b|\bgrowth factor\b|\bdecay factor\b/g, ' ')),
    namedForm: (/\bslope[-\s]?intercept\b|\bpoint[-\s]?slope\b|\bstandard form\b|y\s*=\s*m\s*x\s*\+\s*b|y\s*=\s*kx|\bin the form\b|\bdirect variation\b|\bin terms of\b|\bsolved? for\b|\bfunction notation\b|\bas a function\b|\bisolat/.test(w)),
    rewriteAsked: /\brewrite\b|\bfactor(ed)?\b(?! of)|\bexpand\b|\bdistribut|\bsimplif|\bwithout parentheses\b|\bas a product\b|\bcombine like terms\b|\bequivalent expression\b/.test(w) && !/\bscale factor\b/.test(w),
  };
};

/** Is a form-request word used for something other than the equation's form? */
export const innocentFormWord = (words, request) => {
  const w = plain(words).toLowerCase();
  const r = String(request || '').toLowerCase();
  if (/factor/.test(r)) return /\bscale factor\b|\bgreatest common factor\b|\bfactor of\b/.test(w);
  if (/transform/.test(r)) return /\btransformation\b|\btranslat|\breflect|\brotat|\bdilat/.test(w);
  if (/^forms?$/.test(r)) return !/\bin the form\b|\bform of\b|\bslope[-\s]?intercept form\b|\bstandard form\b|\bpoint[-\s]?slope form\b|\bfactored form\b|\bvertex form\b|\bsimplest form\b/.test(w);
  return false;
};

/**
 * The class of an unexpected verdict, or null when the verdict is the one
 * a teacher would want. `row` = { probe, accepted, words, field, lineForm }.
 */
// A box that asks for the statement at one step of a solution (after squaring,
// the positive case, the equation from E2-2E1, the initial condition).
const STEP_ASKED = /\bafter (squaring|cubing|substitut|eliminat|adding|subtracting|multiplying|dividing|isolat)|\b(positive|negative) (linear )?case\b|\bfrom \$?[ER]_?\d|\bR_?\d\s*[-+]|\bremains\b|\breduced equations?\b|\bnew (r\d )?equation\b|\bequal-exponents\b|\bequivalent exponential\b|\binitial condition\b|\bequivalent condition after\b/i;

const short = (value) => { const t = String(value ?? '').replace(/\s+/g, ' ').trim(); return t.length > 60 ? `${t.slice(0, 60)}…` : t; };

export const classify = ({ probe, accepted, words, lineForm = null, keyLetter = null, fieldLabel = '' }) => {
  const a = asks(words);
  const expectRight = probe.sameMath;
  if (probe.kind === 'key') {
    return accepted ? null : { behaviour: 'B9', klass: 'probable fault', because: 'the key itself is refused' };
  }
  if (accepted === expectRight) {
    // The grader did what the mathematics says. Two kinds are still questions
    // about what the prompt wanted: a solved inequality or an evaluated number
    // accepted where a model or an unevaluated form was asked.
    if (accepted && probe.kind === 'solved' && probe.behaviour === 'B4' && a.model && !a.solve) {
      return { behaviour: 'B4', klass: a.noSolve ? 'probable fault' : 'teacher', because: a.noSolve ? 'prompt says not to solve' : 'prompt asks for an inequality that models the situation; the solved inequality is accepted' };
    }
    if (accepted && probe.kind === 'evaluated-number' && (a.unevaluated || /as a fraction|as a power/i.test(fieldLabel)) && !/\bevaluate\b|\bvalue of\b/.test(plain(words).toLowerCase())) {
      return { behaviour: 'B5', klass: /prime factori|exponent|as a power|repeated multiplication|without evaluating|as a fraction/.test(`${plain(words)} ${fieldLabel}`.toLowerCase()) ? 'probable fault' : 'teacher', because: 'the number is accepted where the prompt asks for an expression or form' };
    }
    if (accepted && probe.kind === 'prompt-expression-copied' && a.rewriteAsked) {
      return { behaviour: 'B5', klass: 'probable fault', because: 'the expression copied from the prompt is accepted where the prompt asks for it rewritten' };
    }
    if (accepted && probe.kind === 'expanded-form' && a.factor) {
      return { behaviour: 'B5', klass: 'probable fault', because: 'the expanded polynomial is accepted where the prompt asks to factor' };
    }
    return null;
  }
  if (!expectRight && accepted) {
    return { behaviour: probe.behaviour, klass: 'probable fault', because: `a wrong answer is accepted (${probe.kind})` };
  }
  // A correct answer refused.
  switch (probe.kind) {
    case 'trailing-full-stop':
      return { behaviour: 'B2', klass: 'probable fault', because: 'a full stop after a correct answer' };
    case 'other-letter':
      if (/^[xy]$/.test(keyLetter || '') && /\b(range|domain)\b/i.test(fieldLabel || '')) {
        return { behaviour: 'B1', klass: 'intended', because: `a ${/range/i.test(fieldLabel) ? 'range' : 'domain'} is written in ${keyLetter} by convention` };
      }
      if (keyLetter && new RegExp(`(?<![A-Za-z])${keyLetter}_`).test(String(probe.keyText || ''))) {
        return { behaviour: 'B1', klass: 'teacher', because: `${keyLetter} names a sequence or quantity (subscripted); another name may or may not be acceptable` };
      }
      return letterNamed(words, keyLetter)
        ? { behaviour: 'B1', klass: 'intended', because: `the prompt uses the letter ${keyLetter}` }
        : { behaviour: 'B1', klass: 'probable fault', because: `the prompt never names ${keyLetter}; the student chose another letter` };
    case 'conditions-reordered':
    case 'chain':
    case 'chain-reversed':
      return { behaviour: 'B9', klass: 'probable fault', because: `the same conditions written ${probe.kind === 'conditions-reordered' ? 'in the other order' : 'as one chain'}` };
    case 'sides-swapped':
      return { behaviour: 'B9', klass: 'probable fault', because: 'the same statement with its sides swapped' };
    case 'solved': {
      const label = plain(fieldLabel || '').toLowerCase();
      if (/equation|inequality|after|case|isolated|remains|reduced|model|expression|condition/.test(label)) {
        return { behaviour: probe.behaviour, klass: 'intended', because: `the box asks for a particular statement ("${short(fieldLabel)}"), not the solution` };
      }
      const step = STEP_ASKED.exec(plain(words));
      if (step) return { behaviour: probe.behaviour, klass: 'intended', because: `the prompt asks for the statement at one step ("${step[0]}"), not the solution` };
      if (a.model || a.noSolve) return { behaviour: probe.behaviour, klass: 'intended', because: 'prompt asks for a model, not a solution' };
      return { behaviour: probe.behaviour, klass: 'teacher', because: 'the solved form is refused and the prompt does not say which form' };
    }
    case 'all-on-one-side':
    case 'constant-moved':
    case 'scaled':
      if (STEP_ASKED.test(`${plain(fieldLabel || '')} ${plain(words)}`)) {
        return { behaviour: 'B6', klass: 'intended', because: `the box asks for the statement at a particular step ("${short(fieldLabel)}")` };
      }
      return { behaviour: 'B6', klass: 'teacher', because: a.model ? 'an equivalent model (rearranged or scaled) is refused' : 'an equivalent statement is refused; the prompt names no form' };
    case 'standard-form':
    case 'standard-form-doubled':
    case 'slope-intercept':
    case 'point-slope': {
      if (lineForm?.lineForm === 'any') return { behaviour: 'B9', klass: 'probable fault', because: 'an any-form line field refused another form of its line' };
      if (lineForm && ['form-named-by-field', 'form-named-by-question'].includes(lineForm.reason)) {
        if (a.namedForm) return { behaviour: 'B7', klass: 'intended', because: `the prompt names a form ("${lineForm.request}")` };
        return innocentFormWord(words, lineForm.request)
          ? { behaviour: 'B7', klass: 'probable fault', because: `the any-form reading was switched off by the words "${lineForm.request}", used in the text for something else` }
          : { behaviour: 'B7', klass: 'teacher', because: `the any-form reading was switched off by the words "${lineForm.request}"; whether they ask for this form is a reading of the prompt` };
      }
      if (lineForm?.reason === 'question-shows-the-line') return { behaviour: 'B7', klass: 'teacher', because: 'the any-form reading is off because the question text shows the key line' };
      return { behaviour: 'B7', klass: 'teacher', because: `another form of the same line refused (line-form decision: ${lineForm?.reason || 'none recorded'})` };
    }
    case 'evaluated-number': {
      // A decimal for an irrational or a set is rightly refused, and so is any
      // number where an exact or simplest form is asked.
      const integer = /^-?\d+$/.test(String(probe.value));
      if (!integer || a.unevaluated || /\bexact\b|\bsimplest\b|\brationali[sz]e\b|\bsolution set\b|\bset\b/i.test(`${plain(words)} ${fieldLabel}`)) return null;
      return { behaviour: 'B5', klass: 'teacher', because: 'the evaluated number is refused' };
    }
    case 'prompt-expression-copied':
      return null;
    case 'expanded-form':
      if (a.factor || a.rewriteAsked) return null;
      // "Write the cubic function with zeros …": a function is asked for, no form.
      if (/\b(write|build|find)\b[^.?]*\b(cubic|quadratic|quartic|polynomial)( function)?\b|\bbuild the polynomial\b/i.test(plain(words)) && !/\bfactored form\b|\bintercept form\b|\bdimensions?\b/i.test(plain(words))) {
        return { behaviour: 'B5', klass: 'probable fault', because: 'the prompt asks for the function and names no form; the expanded polynomial is refused' };
      }
      return { behaviour: 'B5', klass: 'teacher', because: 'the expanded form of the key is refused' };
    default:
      return { behaviour: probe.behaviour || 'B9', klass: 'teacher', because: `${probe.kind} refused` };
  }
};

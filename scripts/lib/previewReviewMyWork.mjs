/*
 * FOR THE PREVIEW ONLY: functions/lib/reviewMyWork.js, the server's own rule for a student's answers and solutions after
 * an assignment closes, as one file a page can load (previewFunctions.js imports it as `mathmaster-preview:review-my-work`).
 *
 * The two server packages it names are replaced by the few names it uses, and nothing from them is loaded: the page
 * hands the rule its made-up database, so there is no project for it to reach.
 */
import path from 'node:path';
import { build } from 'vite';

export const REVIEW_MY_WORK_ID = 'mathmaster-preview:review-my-work';

const STAND_INS = {
  'firebase-functions/v2/https': `export class HttpsError extends Error {
    constructor(code, message, details) { super(message); this.code = 'functions/' + code; this.details = details; }
  }`,
  // Only the writers of split grade records use these, and the preview writes none.
  'firebase-admin/firestore': 'export const FieldPath = null; export const FieldValue = null;',
  './classroomGradeRuntime': 'export default null;',
};

/** A Vite plugin that answers REVIEW_MY_WORK_ID with the bundled server file. */
export const previewReviewMyWork = async (root) => {
  const { output } = await build({
    root,
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    plugins: [{
      name: 'mathmaster-preview-stand-ins',
      enforce: 'pre',
      resolveId: (id) => (Object.hasOwn(STAND_INS, id) ? `\0stand-in:${id}` : null),
      load: (id) => (id.startsWith('\0stand-in:') ? STAND_INS[id.slice('\0stand-in:'.length)] : null),
    }],
    build: {
      write: false,
      minify: false,
      lib: { entry: path.join(root, 'functions/lib/reviewMyWork.js'), formats: ['es'], fileName: 'review-my-work' },
      rolldownOptions: { output: { codeSplitting: false } },
    },
  }).then((result) => (Array.isArray(result) ? result[0] : result));
  const { code, exports: names } = output[0];
  return {
    name: 'mathmaster-preview-review-my-work',
    enforce: 'pre',
    resolveId: (id) => (id === REVIEW_MY_WORK_ID ? `\0${REVIEW_MY_WORK_ID}` : null),
    load: (id) => {
      if (id !== `\0${REVIEW_MY_WORK_ID}`) return null;
      // A CommonJS file is bundled as one default export.
      return names.includes('loadMyReviewWorkHandler') ? code
        : `${code.replace(/export default ([^;]+);\s*$/, 'const served = $1;')}\nexport const { loadMyReviewWorkHandler, recordClosedPracticeHandler } = served;`;
    },
  };
};

/*
 * THE FIRST LOAD IS JOINED, NOT SCATTERED.
 *
 * The bundler gives every set of modules that the same screens share a file of
 * its own. That is right for a screen opened later: it brings only what is
 * missing. For the first load it only costs: a student's Home came as 191
 * files, all of them always fetched together, each compressed without sight of
 * the others and each carrying the lines that tie it to the rest. Joined, the
 * same code is about 33 KB gzip smaller.
 *
 * A module is joined ONLY where joining cannot make anyone download more. Each
 * group is what one arrival always loads in full:
 *
 *   start        everything the sign-in screen loads;
 *   home         everything src/App.jsx loads: nobody signed in is without it;
 *   teacher      what the teacher kit and the workspace load (App asks for both
 *                as a teacher signs in, always together);
 *   teacherHome  what a teacher's Home, its sidebar and its class bar load.
 *
 * and a module leaves a teacher group when any way through the app reaches it
 * without that group's own files (My Math Path, for one, uses the weekly plan
 * the teacher kit uses): in the group, a student opening that screen would
 * download the teacher's file with it. It keeps the file the bundler gives it.
 *
 * EACH GROUP IS UP TO FOUR FILES, so that a release does not send a returning
 * student all of it again. A file whose words change gets a new name, and so
 * does every file that names it:
 *
 *   …Library   packages, and what they import: new when a package is;
 *   …Steady    modules that hold neither the build's stamp nor an import()
 *              (which writes the names of other files into the code), nor
 *              import one that does: new when their own code is;
 *   …Shared    the steady modules of functions/shared, which import nothing of
 *              the browser's: a release that edits only screens leaves it be;
 *              Home's are only those no later screen loads too (below);
 *   the rest   new in every release, as it was before.
 *
 * HOME'S SHARED RULES THAT A LATER SCREEN ALSO LOADS STAY APART, in the small
 * files the bundler gives them. Joined, Home is 25 KB smaller still, but every
 * release that touched one of them sent a returning student all of them again:
 * up to 78 KB more than before the join. Apart, a returning student downloaded
 * less than before in six of the seven releases this was tried on; the seventh
 * changed what is used of a package, which renews every file that names it.
 *
 * STYLESHEETS ARE NEVER JOINED, nor is a module that brings one with it. Rules
 * of equal weight win by coming later, so the order the sheets link in is part
 * of how a page looks: joined, uiKit.css and rewards.css moved behind rules
 * they used to come before.
 *
 * tests/platform/firstLoadChunks.test.mjs drives planFirstLoadChunks with a
 * miniature graph, and the plugin with a small build.
 */
import path from 'node:path';

/** The modules each arrival starts from, from the repository root. */
export const FIRST_LOAD_ROOTS = Object.freeze({
  start: Object.freeze(['index.html', 'src/main.jsx']),
  home: Object.freeze(['src/App.jsx']),
  teacher: Object.freeze(['src/app/teacher/teacherKit.js', 'src/app/teacher/TeacherWorkspace.jsx']),
  teacherHome: Object.freeze(['src/TeacherHome.jsx', 'src/TeacherSidebar.jsx', 'src/components/teacher/ClassContextBar.jsx']),
});

/**
 * Modules Home's code names in an import and uses nothing of (or a constant the
 * bundler writes in place), so Home never fetched them. Which code of a module
 * is used is not in the graph a plan is made from, so they are named here: in
 * the group they were 6 KB gzip of every first load.
 *
 * NOT ANY MODULE MAY BE NAMED. One that a joined file imports, and that imports
 * from a joined file itself, makes two files import each other: the build is
 * made, and the page then stops on a function that is not there yet. These four
 * import nothing, or only what is in a file before them. Should one of them gain
 * such an import, or another be named that has one, the build stops and says so
 * (filesImportingEachOther, below).
 */
export const NAMED_BUT_NOT_USED = Object.freeze([
  'functions/shared/pathQuestionGeneration.mjs',
  'functions/shared/legacyFieldGrading.mjs',
  'functions/shared/graphReadingAccessibility.mjs',
  'src/platform/mobile/mobileInteractionFoundation.js',
]);

/**
 * Whether a module's code holds the commit and time of its build
 * (vite.config.js, fillBuildIdentity), which are new in every release: by name,
 * or because it takes the whole of `import.meta.env`, which Vite writes out
 * with both in it.
 */
export const carriesStamp = (code) => /import\.meta\.env(?!\??\.\w)|VITE_MATHMASTER_(?:GIT_SHA|BUILT_AT)/.test(code || '');

const isStylesheet = (id) => /\.css(?:$|\?)/.test(id);

/**
 * module id → the group it is joined into. `graph` is every module of the
 * build: id → { imports: static import ids, dynamicImports: import() ids,
 * stamped: carriesStamp of its code }.
 * `roots` as FIRST_LOAD_ROOTS and `leftOut` as NAMED_BUT_NOT_USED, in the
 * graph's own ids; one the build does not hold is passed over. The roots are in
 * no group, so each keeps a chunk under its own name (what
 * scripts/lib/firstLoadBudget.mjs measures by).
 */
export const planFirstLoadChunks = (graph, roots, leftOut = []) => {
  const walk = (starts, next, without = []) => {
    const seen = new Set();
    const stack = [...starts];
    while (stack.length) {
      const id = stack.pop();
      if (seen.has(id) || !graph.has(id) || without.includes(id)) continue;
      seen.add(id);
      stack.push(...next(graph.get(id)));
    }
    return seen;
  };
  const loads = (starts) => walk(starts, (entry) => entry.imports);
  const reachedWithout = (without) => walk(roots.start, (entry) => [...entry.imports, ...entry.dynamicImports], without);

  const start = loads(roots.start);
  const home = loads(roots.home);
  const teacher = loads(roots.teacher);
  const teacherHome = loads(roots.teacherHome);
  const withoutTeacher = reachedWithout(roots.teacher);
  const withoutTeacherHome = reachedWithout(roots.teacherHome);
  const groupOf = (id) => {
    if (start.has(id)) return 'start';
    if (home.has(id)) return 'home';
    if (teacher.has(id)) return withoutTeacher.has(id) ? null : 'teacher';
    if (teacherHome.has(id)) return withoutTeacherHome.has(id) ? null : 'teacherHome';
    return null;
  };

  // What a library imports is the library's too: firestore's re2js is a stub of ours (vite.config.js).
  const library = loads([...graph.keys()].filter((id) => id.includes('/node_modules/')));
  const changesByItself = (id) => graph.get(id).stamped || graph.get(id).dynamicImports.length > 0;
  const layerOf = (id) => {
    if (library.has(id)) return 'Library';
    const loaded = [...loads([id])];
    if (loaded.some(changesByItself)) return '';
    return loaded.every((one) => one.includes('/functions/shared/')) ? 'Shared' : 'Steady';
  };

  const everyRoot = Object.values(roots).flat();
  const laterScreens = loads([...graph.values()].flatMap((entry) => entry.dynamicImports).filter((id) => !everyRoot.includes(id)));
  const groupFor = (id) => {
    const group = groupOf(id);
    if (!group || [...loads([id])].some(isStylesheet)) return null;
    const layer = layerOf(id);
    return group === 'home' && layer === 'Shared' && laterScreens.has(id) ? null : `${group}${layer}`;
  };

  const alone = new Set([...everyRoot, ...leftOut]);
  const plan = new Map();
  for (const id of graph.keys()) {
    const group = alone.has(id) ? null : groupFor(id);
    if (group) plan.set(id, group);
  }
  return plan;
};

/**
 * The first ring of files that import each other, as file names from one round
 * to itself again, or null. The browser runs such files in an order in which one
 * of them uses what the other has not made yet.
 */
export const filesImportingEachOther = (bundle = {}) => {
  const done = new Set();
  const visit = (name, way) => {
    if (way.includes(name)) return [...way.slice(way.indexOf(name)), name];
    if (done.has(name) || bundle[name]?.type !== 'chunk') return null;
    for (const next of bundle[name].imports || []) {
      const ring = visit(next, [...way, name]);
      if (ring) return ring;
    }
    done.add(name);
    return null;
  };
  for (const name of Object.keys(bundle)) {
    const ring = visit(name, []);
    if (ring) return ring;
  }
  return null;
};

/** For vite.config.js: a plugin that reads the finished module graph, and the codeSplitting that follows it. */
export const joinFirstLoad = ({ leftOut = NAMED_BUT_NOT_USED } = {}) => {
  let root = process.cwd();
  let plan = new Map();
  return {
    plugin: {
      name: 'mathmaster:join-first-load',
      apply: 'build',
      configResolved(config) { root = config.root; },
      buildStart() { plan = new Map(); },
      buildEnd(error) {
        if (error) return;
        const graph = new Map([...this.getModuleIds()].map((id) => {
          const info = this.getModuleInfo(id);
          return [id, {
            imports: [...(info?.importedIds || [])],
            dynamicImports: [...(info?.dynamicallyImportedIds || [])],
            stamped: carriesStamp(info?.code),
          }];
        }));
        const idsOf = (files) => files.map((file) => path.join(root, file).split(path.sep).join('/'));
        plan = planFirstLoadChunks(
          graph,
          Object.fromEntries(Object.entries(FIRST_LOAD_ROOTS).map(([name, files]) => [name, idsOf(files)])),
          idsOf(leftOut),
        );
      },
      generateBundle(_options, bundle) {
        const ring = filesImportingEachOther(bundle);
        if (ring) this.error(`Built files import each other, so the page would stop as it loads: ${ring.join(' -> ')}. A module named in NAMED_BUT_NOT_USED (scripts/lib/firstLoadChunks.mjs) must not import from a joined file.`);
      },
    },
    codeSplitting: {
      // A group holds the modules named for it and no others: by default the
      // bundler would add everything they import, whatever arrival it is for.
      includeDependenciesRecursively: false,
      groups: [{ name: (id) => plan.get(id) || null }],
    },
  };
};

// What is wrong with a tenancy inventory, given what the code base really
// has: the collections in firestore.rules, the collections the server names,
// and the deployed functions. Pure: tenancyInventory.test.mjs feeds it the
// real inventory and the real code (expecting nothing wrong), and made-up
// ones (expecting each kind of gap to be reported).

const lastSegment = (path) => String(path).split('/').pop();
const parentOf = (path) => String(path).split('/').slice(0, -1).join('/');

/**
 * Problems with the collection half of an inventory, as sentences.
 *
 *   collections     path -> scope (the inventory)
 *   scopes          the allowed scope values
 *   platformReasons top-level platform collection -> why
 *   undecided       top-level undecided collection -> 'Q<n>'
 *   rulesPaths      every collection path firestore.rules has a match for
 *   serverNames     every collection name the server's code uses
 */
export const collectionInventoryProblems = ({ collections, scopes, platformReasons = {}, undecided = {}, rulesPaths = [], serverNames = [] }) => {
  const problems = [];
  const paths = Object.keys(collections);
  const allowed = new Set(Object.values(scopes));
  const listedNames = new Set(paths.map(lastSegment));
  const rules = new Set(rulesPaths);
  const server = new Set(serverNames);

  rulesPaths.filter((path) => !Object.hasOwn(collections, path)).forEach((path) => {
    problems.push(`firestore.rules has a match for ${path}, which the tenancy inventory does not list: add it to tests/platform/tenancy/tenancyInventory.mjs under the scope it belongs to`);
  });
  serverNames.filter((name) => !listedNames.has(name)).forEach((name) => {
    problems.push(`the server uses the collection ${name}, which the tenancy inventory does not list: add it (as parent/${name} if it is a subcollection) to tests/platform/tenancy/tenancyInventory.mjs`);
  });
  paths.forEach((path) => {
    const scope = collections[path];
    if (!allowed.has(scope)) problems.push(`${path} has the scope ${JSON.stringify(scope)}, which is not one of ${[...allowed].join(', ')}`);
    if (!rules.has(path) && !server.has(lastSegment(path))) problems.push(`${path} is in the tenancy inventory but neither firestore.rules nor the server names it any more: remove it`);
    const parent = parentOf(path);
    if (!parent) return;
    if (!Object.hasOwn(collections, parent)) problems.push(`${path} is listed but its parent ${parent} is not`);
    else if (collections[parent] !== scope) problems.push(`${path} is ${scope} but its parent ${parent} is ${collections[parent]}: a subcollection belongs to whoever owns its parent`);
  });

  const topLevelOf = (scope) => paths.filter((path) => !path.includes('/') && collections[path] === scope);
  topLevelOf(scopes.PLATFORM).filter((name) => !String(platformReasons[name] ?? '').trim()).forEach((name) => {
    problems.push(`${name} is a platform collection with no reason: say in PLATFORM_COLLECTION_REASONS why no district owns it`);
  });
  Object.keys(platformReasons).filter((name) => collections[name] !== scopes.PLATFORM).forEach((name) => {
    problems.push(`PLATFORM_COLLECTION_REASONS explains ${name}, which is not a platform collection`);
  });
  topLevelOf(scopes.UNDECIDED).filter((name) => !/^Q\d+$/.test(String(undecided[name] ?? ''))).forEach((name) => {
    problems.push(`${name} is undecided but names no open question (Q<number>) in UNDECIDED_COLLECTION_QUESTIONS`);
  });
  Object.keys(undecided).filter((name) => collections[name] !== scopes.UNDECIDED).forEach((name) => {
    problems.push(`UNDECIDED_COLLECTION_QUESTIONS lists ${name}, which is not an undecided collection`);
  });
  return problems;
};

/**
 * Problems with the function half: `functions` is the inventory's
 * { platform: {name: why}, beforeDistrict: {name: why}, district: [names] },
 * `deployed` the names the code base deploys.
 */
export const functionInventoryProblems = ({ functions, deployed = [] }) => {
  const problems = [];
  const groups = [
    ['platform', Object.keys(functions.platform)],
    ['beforeDistrict', Object.keys(functions.beforeDistrict)],
    ['district', [...functions.district]],
  ];
  const seen = new Map();
  groups.forEach(([group, names]) => names.forEach((name) => {
    if (seen.has(name)) problems.push(`${name} is listed twice (${seen.get(name)} and ${group})`);
    else seen.set(name, group);
  }));
  const live = new Set(deployed);
  deployed.filter((name) => !seen.has(name)).forEach((name) => {
    problems.push(`the Cloud Function ${name} is not in the tenancy inventory: add it to TENANCY_FUNCTIONS in tests/platform/tenancy/tenancyInventory.mjs (district, unless it touches no district's records)`);
  });
  [...seen.keys()].filter((name) => !live.has(name)).forEach((name) => {
    problems.push(`${name} is in the tenancy inventory but is no longer deployed: remove it`);
  });
  ['platform', 'beforeDistrict'].forEach((group) => Object.entries(functions[group]).filter(([, why]) => !String(why ?? '').trim()).forEach(([name]) => {
    problems.push(`${name} is listed as ${group} with no reason`);
  }));
  return problems;
};

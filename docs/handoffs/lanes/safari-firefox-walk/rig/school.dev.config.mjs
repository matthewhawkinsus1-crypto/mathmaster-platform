// the repository's own demo-school dev server, allowed to serve node_modules through this checkout's link (fonts were refused: 403)
import base from '../tree/tests/browser/teacherWorkflow/vite.config.mjs';
export default { ...base, root: base.root || new URL('../tree', import.meta.url).pathname, server: { ...base.server, fs: { strict: false } } };

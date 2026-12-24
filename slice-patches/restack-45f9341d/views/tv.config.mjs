import path from 'node:path'; import { pathToFileURL } from 'node:url';
const T=process.cwd(); const im=(p)=>import(pathToFileURL(path.join(T,p)));
const { default: base } = await im('tests/browser/teacherWorkflow/vite.config.mjs');
const preview = await im('tests/browser/solverSupportPreview.mjs').catch(() => null);
export default preview ? { ...base, define: { ...base.define, ...preview.SOLVER_SUPPORT_PREVIEW_DEFINE }, cacheDir: `${base.cacheDir}-tv`, plugins: [preview.solverSupportPreviewSwitch(), ...base.plugins] } : { ...base, cacheDir: `${base.cacheDir}-tv` };

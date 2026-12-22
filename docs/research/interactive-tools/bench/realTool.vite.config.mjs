// npx vite build --config docs/research/interactive-tools/bench/realTool.vite.config.mjs --outDir <a folder outside the repository>
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
const here = fileURLToPath(new URL('.', import.meta.url));
export default { root: here, base: './', plugins: [react()], build: { emptyOutDir: true, rollupOptions: { input: `${here}realTool.html` } }, resolve: { dedupe: ['mathjs'] } };

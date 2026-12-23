// node serve-demo.mjs <tree> <port>: the built preview, its front page at /
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [tree, port]=[process.argv[2], +process.argv[3]]; const out=tree+'/dist-demo-school'; const H='/tests/browser/teacherWorkflow/index.html';
const { previewPageHtml }=await import(tree+'/scripts/lib/demoSchoolPreviewPage.mjs'); const front=previewPageHtml(H);
const T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.woff':'font/woff','.wav':'audio/wav','.mp3':'audio/mpeg','.png':'image/png'};
http.createServer((q,r)=>{ if(q.url==='/'||q.url.startsWith('/?')){r.writeHead(200,{'content-type':'text/html; charset=utf-8'});return r.end(front);} let f=path.join(out,decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(out)||!fs.existsSync(f)||!fs.statSync(f).isFile()) f=out+H; r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r);}).listen(port,'127.0.0.1');

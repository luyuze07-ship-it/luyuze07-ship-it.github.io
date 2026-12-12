import { spawn, spawnSync } from 'node:child_process';
import { readFileSync, realpathSync, watch } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const clients = new Set();
let failed, revision, timer;

function build() {
  const result = spawnSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' });
  failed = result.status !== 0;
  if (failed) console.error('构建失败。修正上面的错误并保存文件后将自动重试。');
  revision = Date.now();
  for (const client of clients) client.write(`data: ${revision}\n\n`);
}

// 生成的网页、搜索索引和 KaTeX 文件不参与监听。
for (const dir of ['content', 'scripts', 'assets/img', 'assets']) {
  watch(dir, { recursive: dir !== 'assets' }, (_, name) => {
    if (dir === 'assets' && !/^[^/\\]+\.(css|js|svg)$/i.test(name)) return;
    clearTimeout(timer);
    timer = setTimeout(build, 120);
  });
}
build();

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.ttf': 'font/ttf', '.pdf': 'application/pdf'
};

function readPublicFile(path) {
  if (path.endsWith('/')) path += 'index.html';
  if (!/^\/(index\.html$|404\.html$|(blog|projects|about)\/.*\.html$|assets\/)/.test(path)) return;
  if (path.includes('\\') || path.split('/').some(part => part.startsWith('.'))) return;
  const file = resolve('.' + path);
  const type = types[extname(path).toLowerCase()];
  try {
    if (type && file === realpathSync(file)) return { type, body: readFileSync(file) };
  } catch { /* 未找到的文件交给 404 页面处理。 */ }
}

const server = createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  let path;
  try {
    path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  } catch {
    return res.writeHead(400).end();
  }
  if (path === '/__reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream' });
    res.write(`data: ${revision}\n\n`);
    clients.add(res);
    res.on('close', () => clients.delete(res));
    return;
  }
  if (/^\/(blog|projects|about)(\/[^/.]+)?$/.test(path)) {
    return res.writeHead(302, { Location: encodeURI(path + '/') }).end();
  }
  let file = readPublicFile(path);
  if (failed) {
    res.statusCode = 500;
    file = { type: types['.html'], body: '<!doctype html><meta charset="utf-8"><p>构建失败，请查看终端。修正文件并保存后，预览会自动刷新。</p>' };
  } else if (!file) {
    res.statusCode = 404;
    file = readPublicFile('/404.html') ?? { type: types['.html'], body: '404' };
  }
  res.setHeader('Content-Type', file.type);
  if (file.type !== types['.html']) return res.end(file.body);
  const reload = `<script>new EventSource('/__reload').onmessage=e=>{if (+e.data!==${revision}) location.reload()}</script>`;
  res.end(String(file.body).replace(/(?=<\/body>)|$/i, reload));
});

let port = 4173;
server.on('error', error => {
  if (error.code !== 'EADDRINUSE') throw error;
  server.listen(++port, '127.0.0.1');
});
server.on('listening', () => {
  const url = `http://127.0.0.1:${port}/`;
  console.log(`本地预览 ${url}  保存文件自动刷新，按 Ctrl+C 退出。`);
  if (process.env.OPEN_BROWSER === '1' && process.platform === 'darwin') spawn('open', [url]);
});
server.listen(port, '127.0.0.1');

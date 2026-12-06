import http from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const base = path.dirname(fileURLToPath(import.meta.url));
// Support both the original public/ folder and a flattened GitHub upload.
const candidates = [path.join(base, 'public'), base];
let root;
for (const candidate of candidates) {
  try {
    if ((await stat(path.join(candidate, 'index.html'))).isFile()) {
      root = candidate;
      break;
    }
  } catch { /* Try the next supported layout. */ }
}
if (!root) {
  console.error('Не найден index.html. Загрузите папку public целиком рядом с server.mjs либо поместите файлы игры рядом с ним.');
  process.exit(1);
}

// Never expose server code, secrets, configuration or architecture files.
const gameFiles = new Set([
  'index.html', 'style.css', 'app.js', 'engine.js', 'storage.js',
  'progression.js', 'audio.js', 'room.js', 'effects.js', 'locked.html',
  'favicon.ico', 'favicon.svg', 'manifest.webmanifest'
]);
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json'
};
const server = http.createServer(async (req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400); return res.end('Bad request');
  }
  if (pathname.startsWith('/api/')) {
    res.writeHead(501, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify({error: 'Server persistence and payments are not enabled in this MVP.'}));
  }
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, {'Allow': 'GET, HEAD'}); return res.end();
  }
  if (pathname === '/healthz') {
    res.writeHead(200, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'});
    return res.end(req.method === 'HEAD' ? undefined : JSON.stringify({ok: true, mode: 'prototype', payments: false}));
  }
  const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!gameFiles.has(relative)) {
    res.writeHead(404); return res.end('Not found');
  }
  try {
    const data = await readFile(path.join(root, relative));
    res.writeHead(200, {
      'Content-Type': mime[path.extname(relative)] || 'application/octet-stream',
      'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer'
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch (error) {
    console.error(`Не удалось прочитать файл игры ${relative}: ${error.code}`);
    res.writeHead(error.code === 'ENOENT' ? 404 : 500);
    res.end(error.code === 'ENOENT' ? 'Not found' : 'Server error');
  }
});
const port = Number(process.env.PORT || 10000);
server.listen(port, '0.0.0.0', () => {
  console.log(`Сервер слушает 0.0.0.0:${port}`);
  console.log(`Файлы игры: ${root}; главная страница: index.html`);
});
server.on('error', error => {console.error(error.message); process.exit(1);});
process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 10000).unref();
});

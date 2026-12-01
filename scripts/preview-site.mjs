import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { siteAssets as assets } from './site-assets.mjs';

// Preview and static export share one allowlist; raw project paths are never exposed.
const site = new URL('../site/', import.meta.url);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.mp4': 'video/mp4',
};
const server = createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    response.end();
    return;
  }
  const target = assets.get(new URL(request.url, 'http://127.0.0.1').pathname);
  if (!target) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('页面不存在');
    return;
  }
  try {
    const body = await readFile(target);
    const extension = target.pathname.slice(target.pathname.lastIndexOf('.'));
    const headers = {
      'Content-Type': types[extension] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Length': body.length,
    };
    // Media players seek with single byte ranges; mirror static hosting locally, including suffix and invalid-range responses.
    let start = 0;
    let end = body.length - 1;
    const range = extension === '.mp4' && request.headers.range;
    if (extension === '.mp4') headers['Accept-Ranges'] = 'bytes';
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match && (match[1] || match[2])) {
        start = match[1] ? Number(match[1]) : Math.max(0, body.length - Number(match[2]));
        end = match[1] && match[2] ? Math.min(Number(match[2]), end) : end;
      } else start = body.length;
      if (
        !Number.isSafeInteger(start) ||
        !Number.isSafeInteger(end) ||
        start > end ||
        start >= body.length
      ) {
        response.writeHead(416, { 'Content-Range': `bytes */${body.length}`, 'Content-Length': 0 });
        response.end();
        return;
      }
      headers['Content-Range'] = `bytes ${start}-${end}/${body.length}`;
      headers['Content-Length'] = end - start + 1;
    }
    response.writeHead(range ? 206 : 200, headers);
    response.end(request.method === 'HEAD' ? undefined : body.subarray(start, end + 1));
  } catch {
    // A missing public asset is reported honestly without leaking filesystem paths to the browser.
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('资源暂时无法读取');
  }
});
server.on('error', (error) => {
  console.error(`Website preview: ${error.message}`);
  process.exitCode = 1;
});
server.listen(8128, '127.0.0.1', () =>
  console.log(`SITE_READY http://127.0.0.1:8128/ (${fileURLToPath(site)})`),
);
process.once('SIGINT', () => server.close());
process.once('SIGTERM', () => server.close());

// ./scripts/serve_web.mjs

import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { create_countries_api } from './countries_api.mjs';

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};



function send_error(response, status, message) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(message);
}


async function send_file(request, response, root) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    send_error(response, 405, 'Method is not allowed');

    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    send_error(response, 400, 'Bad URL');

    return;
  }
  if (pathname === '/') {
    pathname = '/index.html';
  }
  const file = resolve(root, `.${pathname}`);
  if (!file.startsWith(`${root}${sep}`)) {
    send_error(response, 404, 'File is not found');

    return;
  }
  try {
    const actual_file = await realpath(file);
    if (!actual_file.startsWith(`${root}${sep}`)) {
      send_error(response, 404, 'File is not found');

      return;
    }
    const info = await stat(actual_file);
    if (!info.isFile()) {
      send_error(response, 404, 'File is not found');

      return;
    }
    let cache_control = 'no-cache';
    if (pathname.startsWith('/assets/')) {
      cache_control = 'public, max-age=31536000, immutable';
    }
    const headers = {
      'Content-Type': CONTENT_TYPES[extname(actual_file)] ?? 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': cache_control,
      'X-Content-Type-Options': 'nosniff'
    };
    response.writeHead(200, headers);
    if (request.method === 'HEAD') {
      response.end();
    } else {
      const stream = createReadStream(actual_file);
      stream.on('error', () => response.destroy());
      stream.pipe(response);
    }
  } catch {
    send_error(response, 404, 'File is not found');
  }
}


export async function create_web_server(directory) {
  const root = await realpath(directory);
  const countries_api = create_countries_api();


  const handle_request = async (request, response) => {
    try {
      const handled = await countries_api(request, response);
      if (!handled) {
        await send_file(request, response, root);
      }
    } catch {
      response.destroy();
    }
  };

  return createServer(handle_request);
}

// ./scripts/serve_web.mjs

import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pipeline } from 'node:stream';
import { extname, relative, resolve, sep } from 'node:path';
import { create_countries_api } from './countries_api.mjs';

const MAX_ACTIVE_REQUESTS = 64;
const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'none'"
].join('; ');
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
  if (pathname.includes('\\') || pathname.includes('\0') || pathname.split('/').some((part) => part.startsWith('.'))) {
    send_error(response, 404, 'File is not found');

    return;
  }
  if (pathname === '/') {
    pathname = '/index.html';
  }
  if (!Object.hasOwn(CONTENT_TYPES, extname(pathname))) {
    send_error(response, 404, 'File is not found');

    return;
  }
  const file = resolve(root, `.${pathname}`);
  if (!file.startsWith(`${root}${sep}`)) {
    send_error(response, 404, 'File is not found');

    return;
  }
  try {
    const actual_file = await realpath(file);
    const actual_parts = relative(root, actual_file).split(sep);
    if (!actual_file.startsWith(`${root}${sep}`) || actual_parts.some((part) => part.startsWith('.')) || !Object.hasOwn(CONTENT_TYPES, extname(actual_file))) {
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
      pipeline(stream, response, () => {});
    }
  } catch {
    send_error(response, 404, 'File is not found');
  }
}


export async function create_web_server(directory) {
  const root = await realpath(directory);
  const countries_api = create_countries_api();
  let active_requests = 0;


  const handle_request = async (request, response) => {
    response.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    response.setHeader('Cache-Control', 'no-store');
    if (request.headers['transfer-encoding'] || Number(request.headers['content-length'] || 0) > 0) {
      response.setHeader('Connection', 'close');
      send_error(response, 413, 'Request body is not allowed');

      return;
    }
    if (active_requests >= MAX_ACTIVE_REQUESTS) {
      response.setHeader('Connection', 'close');
      response.setHeader('Retry-After', '1');
      send_error(response, 503, 'Server is busy');

      return;
    }
    active_requests++;
    response.once('close', () => active_requests--);
    try {
      const handled = await countries_api(request, response);
      if (!handled && !response.destroyed) {
        await send_file(request, response, root);
      }
    } catch {
      response.destroy();
    }
  };
  const server_options = {
    maxHeaderSize: 8192,
    headersTimeout: 10000,
    requestTimeout: 10000,
    connectionsCheckingInterval: 1000,
    keepAliveTimeout: 5000
  };
  const server = createServer(server_options, handle_request);
  server.maxConnections = 256;
  server.maxRequestsPerSocket = 100;
  server.maxHeadersCount = 50;
  server.setTimeout(15000, (socket) => socket.destroy());

  return server;
}

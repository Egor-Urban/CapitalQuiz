// ./scripts/countries_api.mjs

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { serialize_countries, validate_countries } from '../src/data/countries_schema.mjs';

export const COUNTRIES_FILE = new URL('../src/data/countries.json', import.meta.url);
export const API_PATH = '/api/countries/';



export async function read_database(file = COUNTRIES_FILE) {
  const countries = JSON.parse(await readFile(file, 'utf8'));
  if (!validate_countries(countries)) {
    throw new Error('Country data is not valid');
  }
  const text = serialize_countries(countries);
  const hash = createHash('sha256').update(text).digest('hex');
  const metadata = {
    hash,
    algorithm: 'sha256',
    schema_version: 1,
    count: countries.length,
    download_url: `${API_PATH}${hash}.json`
  };

  return { text, hash, metadata };
}


function send_json(request, response, status, text, cache_control = 'no-store') {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(text),
    'Cache-Control': cache_control,
    'X-Content-Type-Options': 'nosniff'
  };
  response.writeHead(status, headers);
  if (request.method === 'HEAD') {
    response.end();
  } else {
    response.end(text);
  }
}


export function create_countries_api(file = COUNTRIES_FILE) {
  const versions = new Map();
  let cached_database;
  let pending_read;
  let next_read = 0;


  async function get_database() {
    if (pending_read) {
      return pending_read;
    }
    if (Date.now() < next_read) {
      if (!cached_database) {
        throw new Error('Country data is not ready');
      }

      return cached_database;
    }
    pending_read = read_database(file);
    try {
      cached_database = await pending_read;
    } catch (error) {
      cached_database = undefined;
      throw error;
    } finally {
      next_read = Date.now() + 1000;
      pending_read = undefined;
    }

    return cached_database;
  }


  async function handle_api(request, response) {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (!path.startsWith(API_PATH)) {
      return false;
    }
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'If-None-Match');
    response.setHeader('Access-Control-Expose-Headers', 'ETag');
    if (request.method === 'OPTIONS') {
      response.writeHead(204);
      response.end();

      return true;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.setHeader('Allow', 'GET, HEAD, OPTIONS');
      send_json(request, response, 405, '{"error":"Method is not allowed"}');

      return true;
    }
    if (path !== `${API_PATH}hash` && !/^[a-f0-9]{64}\.json$/.test(path.slice(API_PATH.length))) {
      send_json(request, response, 404, '{"error":"Country version is not found"}');

      return true;
    }
    try {
      const database = await get_database();
      versions.set(database.hash, database.text);
      if (versions.size > 8) {
        versions.delete(versions.keys().next().value);
      }
      if (path === `${API_PATH}hash`) {
        response.setHeader('ETag', `"${database.hash}"`);
        send_json(request, response, 200, JSON.stringify(database.metadata));
      } else {
        const match = path.slice(API_PATH.length).match(/^([a-f0-9]{64})\.json$/);
        const text = match && versions.get(match[1]);
        if (typeof text === 'string') {
          send_json(request, response, 200, text, 'public, max-age=31536000, immutable');
        } else {
          send_json(request, response, 404, '{"error":"Country version is not found"}');
        }
      }
    } catch {
      send_json(request, response, 503, '{"error":"Country data is not ready"}');
    }

    return true;
  }

  return handle_api;
}

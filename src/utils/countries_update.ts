// ./src/utils/countries_update.ts

import { Country } from '../types';
import { serialize_countries, validate_countries } from '../data/countries_schema.mjs';

const CACHE_KEY = 'capital_quiz_countries_v1';
const MAX_BYTES = 512 * 1024;



export async function hash_countries(countries: Country[]) {
  const bytes = new TextEncoder().encode(serialize_countries(countries));
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  let hash = '';
  for (const byte of digest) {
    hash += byte.toString(16).padStart(2, '0');
  }

  return hash;
}


export async function read_country_cache(fallback: Country[], storage: Storage | null) {
  try {
    const raw = storage?.getItem(CACHE_KEY);
    if (raw && raw.length <= MAX_BYTES) {
      const saved = JSON.parse(raw);
      if (
        saved &&
        validate_countries(saved.countries) &&
        (await hash_countries(saved.countries)) === saved.hash
      ) {
        return saved.countries;
      }
    }
  } catch {}

  return fallback;
}


async function read_response(response: Response, max_bytes: number) {
  if (!response.ok || !response.body) {
    throw new Error('Country request failed');
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) {
        text += decoder.decode();

        return JSON.parse(text);
      }
      size += part.value.byteLength;
      if (size > max_bytes) {
        throw new Error('Country response is too large');
      }
      text += decoder.decode(part.value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}


export async function update_countries(current: Country[], options: UpdateOptions) {
  const { server_url, signal, storage, fetch_data = fetch } = options;
  const hash = await hash_countries(current);
  const request_options: RequestInit = { signal, cache: 'no-store' };
  const metadata_response = await fetch_data(`${server_url}/api/countries/hash`, request_options);
  const metadata = await read_response(metadata_response, 4096);
  if (
    !metadata ||
    metadata.schema_version !== 1 ||
    metadata.algorithm !== 'sha256' ||
    typeof metadata.hash !== 'string' ||
    !/^[a-f0-9]{64}$/.test(metadata.hash)
  ) {
    throw new Error('Country version is not valid');
  }
  const path = `/api/countries/${metadata.hash}.json`;
  if (
    metadata.download_url !== path ||
    !Number.isInteger(metadata.count) ||
    metadata.count < 1 ||
    metadata.count > 1000
  ) {
    throw new Error('Country download link is not valid');
  }
  if (metadata.hash === hash) {
    return { countries: current, updated: false };
  }
  const response = await fetch_data(`${server_url}${path}`, { signal, cache: 'no-store' });
  const countries: unknown = await read_response(response, MAX_BYTES);
  if (
    !validate_countries(countries) ||
    countries.length !== metadata.count ||
    (await hash_countries(countries)) !== metadata.hash
  ) {
    throw new Error('Country download check failed');
  }
  if (signal.aborted) {
    throw new Error('Country update was stopped');
  }
  const saved = JSON.stringify({ hash: metadata.hash, countries });
  try {
    storage?.setItem(CACHE_KEY, saved);
  } catch {}

  return { countries, updated: true };
}



interface UpdateOptions {
  server_url: string;
  signal: AbortSignal;
  storage: Storage | null;
  fetch_data?: typeof fetch;
}

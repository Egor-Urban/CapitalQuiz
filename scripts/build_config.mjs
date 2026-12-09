// ./scripts/build_config.mjs

import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));



export function read_build_config() {
  let file = process.env.CAPITALQUIZ_BUILD_CONFIG || 'config/build.local.json';
  if (file.startsWith('~/')) {
    file = resolve(homedir(), file.slice(2));
  }
  file = resolve(ROOT, file);
  if (!existsSync(file)) {
    return {};
  }

  return JSON.parse(readFileSync(file, 'utf8'));
}


export function country_update_server(config) {
  if (!config.update_server) {
    return '';
  }
  const url = new URL(config.update_server);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('update_server must be an HTTPS origin without a path or credentials');
  }

  return url.origin;
}

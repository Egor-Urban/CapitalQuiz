// ./scripts/build_web.mjs

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { read_database } from './countries_api.mjs';

const ROOT = new URL('../', import.meta.url);



async function list_files(directory, prefix = '') {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const name = `${prefix}${entry.name}`;
    if (entry.isDirectory()) {
      files.push(...(await list_files(join(directory, entry.name), `${name}/`)));
    } else if (name !== 'sw.js') {
      files.push(name);
    }
  }

  return files.sort();
}


async function build_web() {
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc'], { cwd: ROOT, stdio: 'inherit' });
  const vite_args = ['node_modules/vite/bin/vite.js', 'build', '--config', 'config/vite.config.ts'];
  execFileSync(process.execPath, vite_args, { cwd: ROOT, stdio: 'inherit' });
  const output = new URL('../dist/', import.meta.url);
  const database = await read_database();
  const api_directory = new URL('api/countries/', output);
  await mkdir(api_directory, { recursive: true });
  await writeFile(new URL('hash', api_directory), JSON.stringify(database.metadata, null, 2));
  await writeFile(new URL(`${database.hash}.json`, api_directory), database.text);
  const files = await list_files(fileURLToPath(output));
  const hash = createHash('sha256');
  for (const file of files) {
    hash.update(file);
    hash.update(await readFile(new URL(file, output)));
  }
  const version = hash.digest('hex').slice(0, 16);
  const assets = ['/'];
  for (const file of files) {
    if (!file.startsWith('api/')) {
      assets.push(`/${file}`);
    }
  }
  const template = await readFile(new URL('./service_worker.js', import.meta.url), 'utf8');
  const worker = template
    .replace('__CACHE_VERSION__', version)
    .replace('__PRECACHE_ASSETS__', JSON.stringify(assets, null, 2));
  await writeFile(new URL('sw.js', output), worker);
  console.log(`Web build is ready: ${assets.length} offline files and the country API`);
}



await build_web();

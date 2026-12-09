// ./scripts/install_packages.mjs

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const ROOT = new URL('../', import.meta.url);
const LOCK_FILE = new URL('package-lock.json', ROOT);
const LOCK_STAMP = new URL('node_modules/.capitalquiz_lock', ROOT);



export async function install_packages() {
  const lock = await readFile(LOCK_FILE);
  const hash = createHash('sha256').update(lock).digest('hex');
  let installed_hash = '';
  try {
    installed_hash = await readFile(LOCK_STAMP, 'utf8');
  } catch {}
  if (installed_hash === hash) {
    return;
  }
  const npm_cli = process.env.npm_execpath;
  if (!npm_cli) {
    throw new Error('Run this task with npm');
  }
  const args = [npm_cli, 'ci', '--include=dev', '--no-audit', '--no-fund'];
  execFileSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' });
  await writeFile(LOCK_STAMP, hash);
}

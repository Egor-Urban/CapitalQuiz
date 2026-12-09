// ./scripts/create_android_key.mjs

import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { chmod, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { install_packages } from './install_packages.mjs';
import { android_environment, run_tool } from './android_tools.mjs';



async function create_key() {
  const env = android_environment();
  await install_packages();
  const key_file = env.CAPITALQUIZ_KEY_FILE;
  const settings_file = env.CAPITALQUIZ_SIGNING_FILE;
  if (existsSync(key_file) || existsSync(settings_file)) {
    throw new Error('Signing files already exist. Keep the current key to update the app');
  }
  await mkdir(dirname(key_file), { recursive: true, mode: 0o700 });
  await mkdir(dirname(settings_file), { recursive: true, mode: 0o700 });
  env.CAPITALQUIZ_KEY_PASSWORD = randomBytes(32).toString('hex');
  const keytool = resolve(env.JAVA_HOME, 'bin/keytool');
  const args = [
    '-genkeypair',
    '-keystore',
    key_file,
    '-storepass:env',
    'CAPITALQUIZ_KEY_PASSWORD',
    '-keypass:env',
    'CAPITALQUIZ_KEY_PASSWORD',
    '-alias',
    env.CAPITALQUIZ_KEY_ALIAS,
    '-keyalg',
    'RSA',
    '-keysize',
    '3072',
    '-validity',
    '10000',
    '-dname',
    env.CAPITALQUIZ_KEY_OWNER
  ];
  run_tool(keytool, args, env);
  await chmod(key_file, 0o600);
  const settings = `store_file=${key_file.replaceAll('\\', '/')}\nstore_password=${env.CAPITALQUIZ_KEY_PASSWORD}\nkey_alias=${env.CAPITALQUIZ_KEY_ALIAS}\nkey_password=${env.CAPITALQUIZ_KEY_PASSWORD}\n`;
  await writeFile(settings_file, settings, { mode: 0o600, flag: 'wx' });
  console.log('Release key is ready. Back up the configured key and signing properties');
}



try {
  await create_key();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

// ./scripts/android_tools.mjs

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { read_build_config } from './build_config.mjs';

export const PROJECT_DIR = fileURLToPath(new URL('../', import.meta.url));
export const ANDROID_DIR = resolve(PROJECT_DIR, 'native/android');



function config_path(value) {
  if (value.startsWith('~/')) {
    return resolve(homedir(), value.slice(2));
  }

  return resolve(PROJECT_DIR, value);
}


export function android_environment() {
  const env = { ...process.env };
  const config = read_build_config();
  const paths = {
    JAVA_HOME: config.java_home,
    ANDROID_HOME: config.android_sdk,
    GRADLE_USER_HOME: config.gradle_cache || '.local/gradle',
    CAPITALQUIZ_SIGNING_FILE: config.signing_properties || 'native/android/signing.properties',
    CAPITALQUIZ_KEY_FILE: config.key_file || '.local/android/release.jks'
  };
  for (const [name, value] of Object.entries(paths)) {
    if (!env[name] && value) {
      env[name] = config_path(value);
    }
  }
  for (const name of ['JAVA_HOME', 'ANDROID_HOME']) {
    if (!env[name] || !existsSync(env[name])) {
      throw new Error(`Set ${name} in the environment or config/build.local.json (see config/build.example.json)`);
    }
  }
  env.CAPITALQUIZ_KEY_ALIAS = config.key_alias || 'capitalquiz';
  env.CAPITALQUIZ_KEY_OWNER = config.key_owner || 'CN=CapitalQuiz';

  return env;
}


export function run_tool(command, args, env, cwd = PROJECT_DIR) {
  execFileSync(command, args, { cwd, env, stdio: 'inherit' });
}

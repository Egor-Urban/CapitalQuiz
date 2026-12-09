// ./scripts/clean_project.mjs

import { lstat, readFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const CLEAN_PATHS = [
  'tests',
  'dist',
  'releases',
  'native/releases',
  'node_modules',
  '.local/gradle',
  '.DS_Store',
  'native/.DS_Store',
  'native/android/.gradle',
  'native/android/.idea',
  'native/android/build',
  'native/android/app/build',
  'native/android/local.properties',
  'native/android/app/src/main/assets',
  'native/android/app/capacitor.build.gradle',
  'native/android/capacitor.settings.gradle',
  'native/android/capacitor-cordova-android-plugins'
];



async function clean_project() {
  const old_export = resolve(ROOT, 'CapitalQuiz');
  try {
    const info = await lstat(old_export);
    if (info.isDirectory() && !info.isSymbolicLink()) {
      const manifest = JSON.parse(await readFile(resolve(old_export, 'package.json'), 'utf8'));
      if (manifest.capitalquiz_export === true) {
        await rm(old_export, { recursive: true, force: true });
      }
    }
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
  for (const path of CLEAN_PATHS) {
    await rm(resolve(ROOT, path), { recursive: true, force: true });
    console.log(`Removed: ${path}`);
  }
  console.log('Project is clean. Source, Git and release signing files are kept');
}



try {
  await clean_project();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

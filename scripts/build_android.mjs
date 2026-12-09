// ./scripts/build_android.mjs

import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { install_packages } from './install_packages.mjs';
import { ANDROID_DIR, PROJECT_DIR, android_environment, run_tool } from './android_tools.mjs';



async function build_android() {
  const env = android_environment();
  await install_packages();
  if (!existsSync(env.CAPITALQUIZ_SIGNING_FILE)) {
    throw new Error('Signing file is missing. Run npm run android:key or set signing_properties in config/build.local.json');
  }
  const local_sdk = `sdk.dir=${env.ANDROID_HOME.replaceAll('\\', '/')}\n`;
  await writeFile(resolve(ANDROID_DIR, 'local.properties'), local_sdk);
  run_tool(process.execPath, ['scripts/build_web.mjs'], env);
  run_tool(process.execPath, ['node_modules/@capacitor/cli/bin/capacitor', 'sync', 'android'], env);
  const gradle = resolve(ANDROID_DIR, 'gradlew');
  run_tool(gradle, ['--no-daemon', 'assembleRelease', 'bundleRelease'], env, ANDROID_DIR);
  const manifest = JSON.parse(await readFile(resolve(PROJECT_DIR, 'package.json'), 'utf8'));
  const output = resolve(PROJECT_DIR, 'native/releases');
  await mkdir(output, { recursive: true });
  await copyFile(resolve(ANDROID_DIR, 'app/build/outputs/apk/release/app-release.apk'), resolve(output, `capitalquiz-${manifest.version}.apk`));
  await copyFile(resolve(ANDROID_DIR, 'app/build/outputs/bundle/release/app-release.aab'), resolve(output, `capitalquiz-${manifest.version}.aab`));
  console.log('Signed APK and AAB are ready in native/releases/');
}



try {
  await build_android();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

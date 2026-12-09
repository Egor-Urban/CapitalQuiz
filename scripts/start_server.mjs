// ./scripts/start_server.mjs

/*
Version: 2.1.0
Project: CapitalQuiz
License: Not specified
Developer: Egor Urban
*/

import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { create_web_server } from './serve_web.mjs';
import { install_packages } from './install_packages.mjs';

const ROOT = new URL('../', import.meta.url);



async function main() {
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? '127.0.0.1';
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a whole number from 1 to 65535');
  }
  if (!process.argv.includes('--serve-only')) {
    await install_packages();
    execFileSync(process.execPath, ['scripts/build_web.mjs'], { cwd: ROOT, stdio: 'inherit' });
  }
  const server = await create_web_server(fileURLToPath(new URL('dist/', ROOT)));
  const report_error = (error) => {
    console.error(error.message);
    process.exitCode = 1;
  };
  const report_ready = () => console.log(`CapitalQuiz is ready at http://${host}:${port}`);
  const stop_server = () => server.close();
  server.on('error', report_error);
  server.listen(port, host, report_ready);
  process.on('SIGINT', stop_server);
  process.on('SIGTERM', stop_server);
}



try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

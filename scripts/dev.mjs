import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const env = { ...process.env, PORT: process.env.PORT ?? '3188' };
const commands = [
  ['--import', './scripts/register-source.mjs', 'src/server/index.ts'],
  ['node_modules/vite/bin/vite.js', '--configLoader', 'native', '--host', '127.0.0.1', '--strictPort'],
];
const children = commands.map(args => spawn(process.execPath, args, { cwd: root, env, stdio: 'inherit', windowsHide: true }));
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) if (child.exitCode === null && child.signalCode === null) child.kill();
}

for (const child of children) {
  child.on('error', error => { console.error(error.message); stop(1); });
  child.on('exit', (code, signal) => stop(code ?? (signal ? 1 : 0)));
}
process.on('SIGINT', () => stop(130));
process.on('SIGTERM', () => stop(143));

// Fetches moasis-mcp with npx on first run and passes stdio through.
import { spawn } from 'node:child_process';

const child = spawn('npx', ['-y', 'github:delight0517/moasis-mcp'], {
  stdio: 'inherit',
  shell: process.platform === 'win32' // npx is npx.cmd on Windows
});
child.on('error', (err) => {
  console.error(`moasis: could not start npx: ${err.message}`);
  process.exit(1);
});
child.on('exit', (code) => process.exit(code ?? 1));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));

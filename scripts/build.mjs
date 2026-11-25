import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Force NODE_ENV=production for `next build` even when a platform (e.g. Coolify)
// injects NODE_ENV=development as a build-time environment variable, which causes
// Next.js 15 static prerendering to mismatch React dispatchers (`useContext` null).
const nextBin = fileURLToPath(new URL('../node_modules/next/dist/bin/next', import.meta.url));
const result = spawnSync(process.execPath, [nextBin, 'build'], {
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'production' },
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);

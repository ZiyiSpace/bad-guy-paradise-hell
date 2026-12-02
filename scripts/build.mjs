import path from 'node:path';
process.argv[2] = path.resolve(process.argv[2] || 'dist');
await import('../2026-11-20/only-one-door-replica/scripts/build-cloudflare.mjs');

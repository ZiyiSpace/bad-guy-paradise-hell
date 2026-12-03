import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Preserve classic script order and bytes; publish one content-addressed bundle.
const source = fileURLToPath(new URL('../outputs/', import.meta.url));
const destination = process.argv[2];
if (!destination || !path.isAbsolute(destination)) {
  throw new Error('Usage: node scripts/build-cloudflare.mjs /absolute/release-directory');
}
try {
  await fs.access(destination);
  throw new Error('Release directory already exists; keep prior releases immutable');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const originalHTML = await fs.readFile(path.join(source, 'index.html'), 'utf8');
const pattern = /<script\s+src="([^"]+)"\s*><\/script>/g;
const scripts = [...originalHTML.matchAll(pattern)].map(match => match[1]);
if (scripts.length !== 68 || new Set(scripts).size !== scripts.length ||
    scripts[0] !== 'js/layout.js' ||
    scripts[1] !== 'js/mobile-ui.js' ||
    scripts[scripts.indexOf('js/levels.js') - 1] !== 'js/open-scenery.js' ||
    scripts[scripts.indexOf('js/render.js') - 1] !== 'js/clockwork-art.js' ||
    scripts[scripts.indexOf('js/render.js') + 1] !== 'js/pilot-hd.js' ||
    scripts.at(-1) !== 'js/game.js' || scripts.at(-2) !== 'js/shared-board.js' || scripts.at(-3) !== 'js/player-store.js') {
  throw new Error('Unexpected desktop script list or startup order');
}
const parts = [];
const sourceFiles = {};
const segments = [];
let offset = 0;
for (const name of scripts) {
  if (!/^js\/[\w-]+\.js$/.test(name)) throw new Error('Unexpected script path: ' + name);
  const bytes = await fs.readFile(path.join(source, name));
  const separator = Buffer.from('\n;\n');
  sourceFiles[name] = { sha256: sha(bytes), bytes: bytes.length };
  segments.push({ name, offset, bytes: bytes.length, sha256: sha(bytes) });
  parts.push(bytes, separator);
  offset += bytes.length + separator.length;
}
const bundle = Buffer.concat(parts);
const bundleName = 'js/app-' + sha(bundle).slice(0, 20) + '.js';
const styleBytes = await fs.readFile(path.join(source, 'css/style.css'));
const styleName = 'css/style-' + sha(styleBytes).slice(0, 20) + '.css';
if ((originalHTML.match(/href="css\/style\.css"/g) || []).length !== 1) {
  throw new Error('Unexpected desktop stylesheet reference');
}
let injected = false;
const html = originalHTML.replace(pattern, () => {
  if (injected) return '';
  injected = true;
  return '<script defer src="' + bundleName + '"></script>';
}).replace('href="css/style.css"', 'href="' + styleName + '"');
const published = {};
async function write(name, data) {
  const output = path.join(destination, name);
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, data);
  published[name] = { sha256: sha(Buffer.from(data)), bytes: Buffer.byteLength(data) };
}
await write('index.html', html);
await write(bundleName, bundle);
await write('_headers', await fs.readFile(path.join(source, '_headers')));
sourceFiles['css/style.css'] = { sha256: sha(styleBytes), bytes: styleBytes.length };
await write(styleName, styleBytes);
for (const name of ['assets/floor-texture-v01.png', 'assets/wall-texture-v01.png',
  'assets/cloud-clocktower-background.png', 'assets/cloud-clocktower-background-v2.jpg',
  ...['knight','stone','edge','portal','banner','knight-actions','user-knight-actions'].map(name => 'assets/v22/' + name + '.webp')]) {
  const bytes = await fs.readFile(path.join(source, name));
  sourceFiles[name] = { sha256: sha(bytes), bytes: bytes.length };
  await write(name, bytes);
}
await write('404.html', '<!doctype html><html lang="zh-CN"><meta charset="utf-8">' +
  '<title>页面不存在</title><p>页面不存在。<a href="/">返回游戏</a></p></html>\n');
for (const row of segments) {
  if (sha(bundle.subarray(row.offset, row.offset + row.bytes)) !== row.sha256) {
    throw new Error('Bundle content mismatch: ' + row.name);
  }
}
const manifest = {
  version: 'v4.0.1-alpha.3-first-room-forgiveness', source, destination, bundleName, styleName,
  sourceFiles, segments, published, scriptOrder: scripts,
  unchangedSourceBytesInBundle: true, localLeaderboard: true,
  cloudLeaderboard: false, cloudProgress: false, fullFrameFidelityVerified: false, phoneVerified: false
};
await fs.writeFile(destination + '-manifest.json', JSON.stringify(manifest, null, 2));
console.log(JSON.stringify({ destination, bundleName, scripts: scripts.length,
  files: Object.keys(published).length, bundleBytes: bundle.length }));

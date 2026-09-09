import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const svg = readFileSync(resolve(root, 'public/img/logo.svg'));

const sizes = [
  { file: 'pwa-192.png', size: 192 },
  { file: 'pwa-512.png', size: 512 },
  { file: 'apple-touch-icon.png', size: 180 }
];

for (const { file, size } of sizes) {
  const png = new Resvg(svg, {
    fitTo: { mode: 'width', value: size }
  }).render().asPng();
  writeFileSync(resolve(root, 'public/img', file), png);
  console.log(`wrote public/img/${file} (${size}x${size})`);
}

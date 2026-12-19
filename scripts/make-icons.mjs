import sharp from 'sharp';
import { readFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';

const root = resolve(import.meta.dirname, '..');
const src = readFileSync(resolve(root, 'public/icons/icon.svg'));
const outDir = resolve(root, 'public/icons');
mkdirSync(outDir, { recursive: true });

const jobs = [
  { name: 'icon-192.png', size: 192, padding: 0 },
  { name: 'icon-512.png', size: 512, padding: 0 },
  { name: 'apple-touch-icon.png', size: 180, padding: 0 },
];

for (const job of jobs) {
  await sharp(src).resize(job.size, job.size).png().toFile(resolve(outDir, job.name));
  console.log('wrote', job.name);
}

// Maskable: add 20% safe padding on each side (icon content 60% of canvas)
const maskSize = 512;
const inner = Math.round(maskSize * 0.6);
const pad = Math.round((maskSize - inner) / 2);
const innerBuf = await sharp(src).resize(inner, inner).png().toBuffer();
await sharp({ create: { width: maskSize, height: maskSize, channels: 4, background: '#2a0a45' } })
  .composite([{ input: innerBuf, left: pad, top: pad }])
  .png()
  .toFile(resolve(outDir, 'icon-maskable-512.png'));
console.log('wrote icon-maskable-512.png');

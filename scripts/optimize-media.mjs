import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
const src = '_source/raw/cms', out = 'public/media/cms';
fs.mkdirSync(out, { recursive: true });
const logos = new Set(['52','53','54','55','56','57','58','59','60','61','62','63']);
const report = [];
for (const f of fs.readdirSync(src)) {
  const buf = fs.readFileSync(path.join(src, f));
  if (buf.slice(0, 100).toString().includes('<svg')) { fs.copyFileSync(path.join(src, f), path.join(out, f + '.svg')); report.push(`${f} svg`); continue; }
  const img = sharp(buf); const m = await img.metadata();
  const max = logos.has(f) ? 600 : 2000;
  await img.resize({ width: Math.min(max, m.width), withoutEnlargement: true }).webp({ quality: logos.has(f) ? 90 : 78 }).toFile(path.join(out, f + '.webp'));
  const s = fs.statSync(path.join(out, f + '.webp')).size;
  report.push(`${f} ${m.width}x${m.height} -> ${Math.round(s/1024)}KB`);
}
console.log(report.join('\n'));

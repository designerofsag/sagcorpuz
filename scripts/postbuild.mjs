// Build'dan keyin: har bir <img> ga width/height qo'shadi va katta rasmlar uchun
// 800px variant yaratib srcset beradi (mobil qurilmalarda kamroq yuklanadi).
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const dist = 'dist';
const meta = new Map();
async function info(src) {
  if (meta.has(src)) return meta.get(src);
  const file = path.join(dist, decodeURI(src));
  let m = null;
  if (fs.existsSync(file) && /\.(webp|png|jpe?g)$/i.test(file)) {
    const md = await sharp(file).metadata();
    m = { w: md.width, h: md.height, small: null };
    if (md.width > 1100) {
      const smallSrc = src.replace(/\.webp$/i, '-800.webp');
      const smallFile = path.join(dist, decodeURI(smallSrc));
      if (!fs.existsSync(smallFile)) await sharp(file).resize({ width: 800 }).webp({ quality: 74 }).toFile(smallFile);
      m.small = smallSrc;
    }
  } else if (fs.existsSync(file) && file.endsWith('.svg')) {
    const s = fs.readFileSync(file, 'utf8');
    const vb = s.match(/viewBox="[\d.\s-]*?([\d.]+)\s+([\d.]+)"/);
    if (vb) m = { w: Math.round(+vb[1]), h: Math.round(+vb[2]), small: null };
  }
  meta.set(src, m);
  return m;
}

const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) files.push(p);
  }
})(dist);

let touched = 0;
for (const f of files) {
  let html = fs.readFileSync(f, 'utf8');
  const tags = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  for (const tag of new Set(tags)) {
    const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
    if (!src || !src.startsWith('/')) continue;
    const m = await info(src);
    if (!m) continue;
    let out = tag;
    if (!/\swidth=/.test(out)) out = out.replace('<img', `<img width="${m.w}" height="${m.h}"`);
    if (m.small && !/\ssrcset=/.test(out)) {
      out = out.replace('<img', `<img srcset="${m.small} 800w, ${src} ${m.w}w" sizes="(max-width: 767px) 100vw, (max-width: 1279px) 70vw, 1400px"`);
    }
    if (out !== tag) { html = html.split(tag).join(out); touched++; }
  }
  fs.writeFileSync(f, html);
}
console.log(`postbuild: ${files.length} pages, ${touched} img tags updated, ${[...meta.values()].filter((m) => m?.small).length} small variants`);

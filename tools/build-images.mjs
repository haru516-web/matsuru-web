// public/img 用の画像を assets/ から作る。実行: cd tools && npm run images
import sharp from 'sharp';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const A = (...p) => path.join(R, 'assets', ...p), O = (...p) => path.join(R, 'public', ...p);
const names = ['gothic','street','ruby','scrapbook','bloom','graffiti','concrete','letter'];
for (const n of names) for (const k of ['hero','grid']) {
  const info = await sharp(A('home-previews', `${n}-${k}.webp`)).resize({ width: 640 }).webp({ quality: 82 }).toFile(O('img','previews',`${n}-${k}.webp`));
  console.log(n, k, info.width, info.height);
}
for (const n of ['gallery-dark', 'gallery-light', 'magazine', 'glass', 'neon', 'train']) await sharp(A('home-previews', `${n}.webp`)).resize({ width: 640 }).webp({ quality: 82 }).toFile(O('img','previews',`${n}.webp`));
async function trimmed(src, dst, w) {
  const buf = await sharp(src).trim({ threshold: 25 }).resize({ width: w }).webp({ quality: 90 }).toBuffer({ resolveWithObject: true });
  await sharp(buf.data).toFile(dst); console.log(path.basename(dst), buf.info.width, buf.info.height);
}
await trimmed(A('brand','matsuru-logo-fermata-stacked.png'), O('img','brand','logo-stacked.webp'), 480);
await trimmed(A('brand','matsuru-mark-fermata-transparent.png'), O('img','brand','mark.webp'), 240);
await sharp(A('brand','matsuru-mark-fermata-transparent.png')).trim({ threshold: 1 }).resize({ width: 160 }).png().toFile(O('legal','mark.png'));
for (const f of readdirSync(A('splash'))) await sharp(A('splash', f)).png({ compressionLevel: 9 }).toFile(O('img','brand','splash-'+f));
await sharp(A('app-icon','favicon.png')).resize(32,32).png().toFile(O('favicon.png'));
await sharp(A('app-icon','icon.png')).resize(180,180).flatten({ background: '#fff' }).png().toFile(O('apple-touch-icon.png'));
// OGP 1200x630
const W = 1200, H = 630;
const bgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#faf8f5"/><stop offset="1" stop-color="#ece9e4"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
const logo = await sharp(O('img','brand','logo-stacked.webp')).resize({ width: 370 }).png().toBuffer({ resolveWithObject: true });
const layers = [{ input: logo.data, left: 55, top: Math.round((H - logo.info.height) / 2), blend: 'multiply' }];
const order = [['gallery-dark', 440, 0], ['gothic-hero', 470, 0], ['bloom-hero', 520, 0]];
let x = 480;
for (const [n, h] of order.map(o => [o[0], o[1]])) {
  const p = await sharp(O('img','previews',`${n}.webp`)).resize({ height: h }).png().toBuffer({ resolveWithObject: true });
  const w = p.info.width;
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="26" fill="#fff"/></svg>`);
  const rounded = await sharp(p.data).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const sh = await sharp(Buffer.from(`<svg width="${w+100}" height="${h+100}"><rect x="50" y="62" width="${w}" height="${h}" rx="26" fill="#292521" fill-opacity="0.28"/></svg>`)).blur(14).png().toBuffer();
  const top = Math.round((H - h) / 2);
  layers.push({ input: sh, left: x - 50, top: top - 50 }, { input: rounded, left: x, top });
  x += w - 10;
}
await sharp(Buffer.from(bgSvg)).composite(layers).png({ compressionLevel: 9 }).toFile(O('og-image.png'));
console.log('og ok');

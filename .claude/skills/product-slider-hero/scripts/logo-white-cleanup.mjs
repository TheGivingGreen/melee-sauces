// Usage: node scripts/logo-white-cleanup.mjs [brand/logo-white.png] [assets/logo-white.png] [accentR,G,B]
// Clean brand/logo-white.png without changing shapes or the mark's colours:
// 1) drop stray specks, 2) snap fringe pixels (off-colour anti-aliasing leftovers) to the nearest solid
//    colour of their own shape (white parts stay pure white, accent parts stay their own accent colour),
// 3) anti-alias the hard binary edge with a sub-pixel alpha blur centred on the original outline.
import sharp from 'sharp';
const src = process.argv[2] || 'brand/logo-white.png', out = process.argv[3] || 'assets/logo-white.png';
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const px = Buffer.from(data);
const nb = (q) => { const x = q % W, y = (q / W) | 0; return [x>0?q-1:-1, x<W-1?q+1:-1, y>0?q-W:-1, y<H-1?q+W:-1]; };
// 1) specks: opaque components under 40 px
const seen = new Uint8Array(N);
for (let p = 0; p < N; p++) {
  if (px[p*4+3] < 128 || seen[p]) continue;
  const comp = [p]; seen[p] = 1;
  for (let k = 0; k < comp.length; k++) for (const t of nb(comp[k])) if (t >= 0 && !seen[t] && px[t*4+3] >= 128) { seen[t] = 1; comp.push(t); }
  if (comp.length < 40) for (const q of comp) px[q*4+3] = 0;
}
// 2) classify: 1 = white core, 2 = accent core, 3 = fringe
const ACCENT = (process.argv[4] || '235,28,58').split(',').map(Number); // the logo's accent colour as r,g,b
const cls = new Uint8Array(N);
for (let p = 0; p < N; p++) {
  if (px[p*4+3] < 128) continue;
  const r = px[p*4], g = px[p*4+1], b = px[p*4+2];
  if (Math.min(r, g, b) >= 236) cls[p] = 1;
  else if (Math.hypot(r - ACCENT[0], g - ACCENT[1], b - ACCENT[2]) < 45) cls[p] = 2;
  else cls[p] = 3;
}
// isolated white clusters (leftover outline pixels around accent shapes) are fringe, not letters
const seenW = new Uint8Array(N);
for (let p = 0; p < N; p++) {
  if (cls[p] !== 1 || seenW[p]) continue;
  const comp = [p]; seenW[p] = 1;
  for (let k = 0; k < comp.length; k++) for (const t of nb(comp[k])) if (t >= 0 && !seenW[t] && cls[t] === 1) { seenW[t] = 1; comp.push(t); }
  if (comp.length < 500) for (const c of comp) cls[c] = 3;
}
// multi-source BFS through opaque pixels: each fringe pixel takes the colour of its nearest core pixel
const src_ = new Int32Array(N).fill(-1);
let q = [];
for (let p = 0; p < N; p++) if (cls[p] === 1 || cls[p] === 2) { src_[p] = p; q.push(p); }
while (q.length) { const next = []; for (const p of q) for (const t of nb(p)) if (t >= 0 && cls[t] === 3 && src_[t] < 0) { src_[t] = src_[p]; next.push(t); } q = next; }
let snappedW = 0, snappedR = 0;
for (let p = 0; p < N; p++) if (cls[p] === 3 && src_[p] >= 0) {
  const s = src_[p]; px[p*4] = px[s*4]; px[p*4+1] = px[s*4+1]; px[p*4+2] = px[s*4+2];
  cls[s] === 1 ? snappedW++ : snappedR++;
}
// 3) bleed colours outward into transparent pixels (so the AA ramp has no light/dark halo), then soften alpha
const col = new Int32Array(N).fill(-1);
q = [];
for (let p = 0; p < N; p++) if (px[p*4+3] >= 128) { col[p] = p; q.push(p); }
for (let d = 0; d < 3; d++) { const next = []; for (const p of q) for (const t of nb(p)) if (t >= 0 && col[t] < 0) { col[t] = col[p]; next.push(t); } q = next; }
for (let p = 0; p < N; p++) if (px[p*4+3] < 128 && col[p] >= 0) { const s = col[p]; px[p*4] = px[s*4]; px[p*4+1] = px[s*4+1]; px[p*4+2] = px[s*4+2]; }
const rgb = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).removeAlpha().raw().toBuffer();
const alpha = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).extractChannel(3).blur(0.6).raw().toBuffer();
const img = await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).joinChannel(alpha, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer();
const trimmed = await sharp(img).trim({ threshold: 1 }).png().toBuffer({ resolveWithObject: true });
await sharp(trimmed.data).png().toFile(out);
await sharp(trimmed.data).webp({ quality: 92, alphaQuality: 100 }).toFile(out.replace('.png', '.webp'));
console.log(`white logo: fringe snapped to white ${snappedW}, to red ${snappedR}; trimmed ${trimmed.info.width}x${trimmed.info.height}`);

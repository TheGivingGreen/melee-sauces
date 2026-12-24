// Usage: node scripts/logo-cleanup.mjs [brand/logo.png] [assets/logo.png]
// Remove only the flat light background of brand/logo.png: the outer field plus enclosed
// counters/knockouts (letter holes, gaps inside the mark). The mark itself has no white of its own.
// The mark's own pixels are never recolored: interior pixels keep their exact RGB;
// only the anti-aliased rim against the removed background is un-mixed from white.
import sharp from 'sharp';
const src = process.argv[2] || 'brand/logo.png';
const out = process.argv[3] || 'assets/logo.png';
const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const N = W * H;
const isBg = (i) => {
  const r = data[i*3], g = data[i*3+1], b = data[i*3+2];
  return Math.min(r, g, b) > 222 && Math.max(r, g, b) - Math.min(r, g, b) < 28;
};
// flood fill from every edge pixel
const bg = new Uint8Array(N);
const stack = [];
for (let p = 0; p < N; p++) if (isBg(p)) stack.push(p); // include enclosed counters
for (let x = 0; x < W; x++) { stack.push(x, (H-1)*W + x); }
for (let y = 0; y < H; y++) { stack.push(y*W, y*W + W-1); }
while (stack.length) {
  const p = stack.pop();
  if (bg[p] || !isBg(p)) continue;
  bg[p] = 1;
  const x = p % W, y = (p / W) | 0;
  if (x > 0) stack.push(p-1); if (x < W-1) stack.push(p+1);
  if (y > 0) stack.push(p-W); if (y < H-1) stack.push(p+W);
}
// distance (in px, up to 3) from removed background, for the rim band
const dist = new Uint8Array(N).fill(255);
let frontier = [];
for (let p = 0; p < N; p++) if (bg[p]) { dist[p] = 0; frontier.push(p); }
for (let d = 1; d <= 3; d++) {
  const next = [];
  for (const p of frontier) {
    const x = p % W, y = (p / W) | 0;
    for (const q of [x>0?p-1:-1, x<W-1?p+1:-1, y>0?p-W:-1, y<H-1?p+W:-1]) {
      if (q >= 0 && dist[q] === 255) { dist[q] = d; next.push(q); }
    }
  }
  frontier = next;
}
const outBuf = Buffer.alloc(N * 4);
for (let p = 0; p < N; p++) {
  let r = data[p*3], g = data[p*3+1], b = data[p*3+2], a = 255;
  if (bg[p]) { a = 0; r = g = b = 0; }
  else if (dist[p] <= 2) {
    // un-mix from white using the darkest channel (a dark mark's darkest channel is near 20-60)
    const m = Math.min(r, g, b);
    const ink = Number(process.argv[4] || 24); // darkest channel of the mark's darkest colour (24 for deep reds)
    const alpha = Math.max(0, Math.min(1, (255 - m) / (255 - ink)));
    if (alpha < 0.98) {
      a = Math.round(alpha * 255);
      if (alpha > 0.02) {
        r = Math.round(Math.max(0, Math.min(255, (r - (1 - alpha) * 255) / alpha)));
        g = Math.round(Math.max(0, Math.min(255, (g - (1 - alpha) * 255) / alpha)));
        b = Math.round(Math.max(0, Math.min(255, (b - (1 - alpha) * 255) / alpha)));
      } else { r = g = b = 0; a = 0; }
    }
  }
  outBuf[p*4] = r; outBuf[p*4+1] = g; outBuf[p*4+2] = b; outBuf[p*4+3] = a;
}
const img = sharp(outBuf, { raw: { width: W, height: H, channels: 4 } });
const trimmed = await img.png().toBuffer().then(b => sharp(b).trim({ threshold: 1 }).png().toBuffer({ resolveWithObject: true }));
await sharp(trimmed.data).png().toFile(out);
await sharp(trimmed.data).webp({ quality: 92, alphaQuality: 100 }).toFile(out.replace(/\.png$/, '.webp'));
console.log(`logo: ${W}x${H} -> trimmed ${trimmed.info.width}x${trimmed.info.height}, bg px removed: ${bg.reduce((s,v)=>s+v,0)}`);

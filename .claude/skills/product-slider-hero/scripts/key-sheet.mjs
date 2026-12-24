// Key out the flat key-colour background of a raw sheet, despill, clean edges, save 2048x2048 WebP with alpha.
// Usage: node scripts/key-sheet.mjs work/sheet-1-raw-a1.png assets/sheet-1.webp [--key blue|green]
// Blue (#0000FF) is the default. Use green (#00FF00) when the product or a piece is blue, and match keyHex in sheets.config.json.
import sharp from 'sharp';
const args = process.argv.slice(2);
const [src, out] = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--key');
const KEY = args.includes('--key') ? args[args.indexOf('--key') + 1] : 'blue';
if (!['blue', 'green'].includes(KEY)) throw new Error('--key must be blue or green');
const { data, info } = await sharp(src).resize(2048, 2048, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
// The maths below is written for a blue key. For a green key, swap G and B on the way in and back on the way out.
if (KEY === 'green') for (let p = 0; p < data.length; p += 3) { const g = data[p + 1]; data[p + 1] = data[p + 2]; data[p + 2] = g; }
const W = info.width, H = info.height, N = W * H;
const rgba = Buffer.alloc(N * 4);
// Key dominance: background ~ (0,0,255) => d ~ 255; subjects have d <= ~40.
const LO = 60, HI = 170;
for (let p = 0; p < N; p++) {
  let r = data[p*3], g = data[p*3+1], b = data[p*3+2];
  const d = b - Math.max(r, g);
  let a = d <= LO ? 1 : d >= HI ? 0 : 1 - (d - LO) / (HI - LO);
  // shadowed key in tight gaps (dark navy): judge by blue ratio as well as blue excess
  if (b > 50) { const k = d / b; const a2 = k <= 0.3 ? 1 : k >= 0.6 ? 0 : 1 - (k - 0.3) / 0.3; a = Math.min(a, a2); }
  // despill: strip the blue cast the key leaves behind on rims and through glass
  if (b > Math.max(r, g)) b = Math.max(r, g) + Math.max(0, Math.min(b - Math.max(r, g), 12));
  if (a > 0 && a < 1) { // un-mix partial pixels from the key colour (0,0,255)
    r = Math.min(255, Math.round(r / a)); g = Math.min(255, Math.round(g / a));
    b = Math.min(255, Math.max(r, g) + 0);
  }
  rgba[p*4] = r; rgba[p*4+1] = g; rgba[p*4+2] = b; rgba[p*4+3] = Math.round(a * 255);
}
// remove stray specks: alpha components smaller than 400 px are dropped
const A = new Uint8Array(N); for (let p = 0; p < N; p++) A[p] = rgba[p*4+3] > 8 ? 1 : 0;
const seen = new Uint8Array(N);
for (let p = 0; p < N; p++) {
  if (!A[p] || seen[p]) continue;
  const comp = [p]; seen[p] = 1;
  for (let k = 0; k < comp.length; k++) {
    const q = comp[k], x = q % W, y = (q / W) | 0;
    for (const t of [x>0?q-1:-1, x<W-1?q+1:-1, y>0?q-W:-1, y<H-1?q+W:-1])
      if (t >= 0 && A[t] && !seen[t]) { seen[t] = 1; comp.push(t); }
  }
  if (comp.length < 400) for (const q of comp) rgba[q*4+3] = 0;
}
// edge band: distance (up to 4 px) from the keyed-out area
const dist = new Uint8Array(N).fill(255);
let front = [];
for (let p = 0; p < N; p++) if (rgba[p*4+3] < 128) { dist[p] = 0; front.push(p); }
for (let d = 1; d <= 4; d++) {
  const next = [];
  for (const q of front) { const x = q % W, y = (q / W) | 0;
    for (const t of [x>0?q-1:-1, x<W-1?q+1:-1, y>0?q-W:-1, y<H-1?q+W:-1])
      if (t >= 0 && dist[t] === 255) { dist[t] = d; next.push(t); } }
  front = next;
}
for (let p = 0; p < N; p++) {
  const d = dist[p];
  if (d === 0) { rgba[p*4+3] = Math.round(rgba[p*4+3] * 0.35); }          // choke the outermost partial pixels
  if (d <= 4) {                                                            // kill blue/purple spill on rims
    const r = rgba[p*4], g = rgba[p*4+1];
    rgba[p*4+2] = Math.min(rgba[p*4+2], Math.max(g, (r + g) >> 1));
    if (d <= 2) rgba[p*4+2] = Math.min(rgba[p*4+2], Math.max(r, Math.round(g * 0.8)));
  }
  if (d === 1) rgba[p*4+3] = Math.round(rgba[p*4+3] * 0.8);
}
for (let p = 0; p < N; p++) if (rgba[p*4+3] === 0) rgba[p*4] = rgba[p*4+1] = rgba[p*4+2] = 0;
if (KEY === 'green') for (let p = 0; p < N; p++) { const g = rgba[p*4+1]; rgba[p*4+1] = rgba[p*4+2]; rgba[p*4+2] = g; }
await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 90, alphaQuality: 100, effort: 6 }).toFile(out);
await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).png().toFile(out.replace('assets/', 'work/').replace('.webp', '-keyed.png'));
const m = await sharp(out).metadata();
console.log(`${out}: ${m.width}x${m.height} alpha=${m.hasAlpha}`);

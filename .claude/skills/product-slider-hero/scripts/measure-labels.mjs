// Optional: find a plain light label area inside each product box: the largest connected region of light,
// low-saturation, warm pixels. Only needed for LABEL_ART. Writes assets/labels.json as [x, y, w, h] in sheet px.
import sharp from 'sharp';
import fs from 'node:fs';
const boxes = JSON.parse(fs.readFileSync('assets/boxes.json', 'utf8'));
const out = {};
for (const n of Object.keys(boxes).map(Number)) {
  const [bx, by, bw, bh] = boxes[n][0];
  const { data } = await sharp(`assets/sheet-${n}.webp`).extract({ left: bx, top: by, width: bw, height: bh }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const N = bw * bh, on = new Uint8Array(N);
  for (let p = 0; p < N; p++) {
    const r = data[p*4], g = data[p*4+1], b = data[p*4+2], a = data[p*4+3];
    on[p] = a > 250 && r > 195 && g > 185 && b > 150 && r - b < 70 && r >= b ? 1 : 0;
  }
  const seen = new Uint8Array(N); let best = null;
  for (let p = 0; p < N; p++) {
    if (!on[p] || seen[p]) continue;
    const comp = [p]; seen[p] = 1; let x0 = bw, y0 = bh, x1 = 0, y1 = 0;
    for (let k = 0; k < comp.length; k++) { const c = comp[k], x = c % bw, y = (c / bw) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const t of [x>0?c-1:-1, x<bw-1?c+1:-1, y>0?c-bw:-1, y<bh-1?c+bw:-1]) if (t >= 0 && on[t] && !seen[t]) { seen[t] = 1; comp.push(t); } }
    if (!best || comp.length > best.n) best = { n: comp.length, box: [bx + x0, by + y0, x1 - x0 + 1, y1 - y0 + 1] };
  }
  out[n] = best.box;
  console.log(`sheet ${n} label: [${best.box.join(', ')}] fill ${(best.n / (best.box[2] * best.box[3]) * 100).toFixed(0)}%`);
}
fs.writeFileSync('assets/labels.json', JSON.stringify(out, null, 2) + '\n');

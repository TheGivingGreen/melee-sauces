// Measure each item's tight alpha box per quadrant (alpha > 24, ignoring components under 300 px),
// write assets/boxes.json and a preview per sheet in qa/ with the boxes drawn on.
import sharp from 'sharp';
import fs from 'node:fs';
const S = 2048, Q = 1024, TH = 24, MIN = 300;
const result = {};
for (const n of [1, 2, 3, 4]) {
  const { data } = await sharp(`assets/sheet-${n}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const boxes = [];
  for (const [qx, qy] of [[0, 0], [Q, 0], [0, Q], [Q, Q]]) { // item 0 TL, 1 TR, 2 BL, 3 BR
    const on = new Uint8Array(Q * Q);
    for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) on[y*Q+x] = data[((qy+y)*S + qx + x)*4 + 3] > TH ? 1 : 0;
    const seen = new Uint8Array(Q * Q);
    let x0 = Q, y0 = Q, x1 = -1, y1 = -1, edgeTouch = false;
    for (let p = 0; p < Q*Q; p++) {
      if (!on[p] || seen[p]) continue;
      const comp = [p]; seen[p] = 1;
      for (let k = 0; k < comp.length; k++) { const c = comp[k], x = c % Q, y = (c / Q) | 0;
        for (const t of [x>0?c-1:-1, x<Q-1?c+1:-1, y>0?c-Q:-1, y<Q-1?c+Q:-1]) if (t >= 0 && on[t] && !seen[t]) { seen[t] = 1; comp.push(t); } }
      if (comp.length < MIN) continue;
      for (const c of comp) { const x = c % Q, y = (c / Q) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x === 0 || y === 0 || x === Q-1 || y === Q-1) edgeTouch = true; }
    }
    if (edgeTouch) console.warn(`sheet ${n} quadrant ${qx},${qy}: item touches the centre line or edge`);
    boxes.push([qx + x0, qy + y0, x1 - x0 + 1, y1 - y0 + 1]);
  }
  result[n] = boxes;
  const svg = `<svg width="${S}" height="${S}" xmlns="http://www.w3.org/2000/svg">
    <line x1="${Q}" y1="0" x2="${Q}" y2="${S}" stroke="#888" stroke-width="3" stroke-dasharray="20 14"/>
    <line x1="0" y1="${Q}" x2="${S}" y2="${Q}" stroke="#888" stroke-width="3" stroke-dasharray="20 14"/>
    ${boxes.map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#00E5FF" stroke-width="5"/>
      <text x="${x + 8}" y="${y - 14}" font-family="sans-serif" font-size="44" fill="#fff">${i}: [${x}, ${y}, ${w}, ${h}]</text>`).join('')}
  </svg>`;
  await sharp({ create: { width: S, height: S, channels: 4, background: '#2a2a2a' } })
    .composite([{ input: `assets/sheet-${n}.webp` }, { input: Buffer.from(svg) }])
    .png().toBuffer().then((b) => sharp(b).resize(1024).png().toFile(`qa/sheet-${n}-boxes.png`));
}
fs.writeFileSync('assets/boxes.json', JSON.stringify(result, null, 2) + '\n');
for (const [n, b] of Object.entries(result)) console.log(`sheet ${n}: ${b.map(x => '[' + x.join(', ') + ']').join('  ')}`);

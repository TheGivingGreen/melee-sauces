// Measure each item's tight alpha box per quadrant (alpha > 24, ignoring components under 300 px),
// write assets/boxes.json and a preview per sheet in qa/ with the boxes drawn on.
import sharp from 'sharp';
import fs from 'node:fs';
const S = 2048, Q = 1024, TH = 24, MIN = 300;
const result = {};
const SHEETS = fs.readdirSync('assets').map((f) => f.match(/^sheet-(\d+)\.webp$/)?.[1]).filter(Boolean).map(Number).sort((a, b) => a - b);
fs.mkdirSync('qa', { recursive: true });
for (const n of SHEETS) {
  const { data } = await sharp(`assets/sheet-${n}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Connected components over the whole sheet; each component joins the quadrant holding its
  // centre, so an item that slightly crosses a centre line (a tall product's base, say) stays whole.
  const on = new Uint8Array(S * S);
  for (let p = 0; p < S * S; p++) on[p] = data[p * 4 + 3] > TH ? 1 : 0;
  const seen = new Uint8Array(S * S);
  const acc = [0, 1, 2, 3].map(() => ({ x0: S, y0: S, x1: -1, y1: -1 }));
  for (let p = 0; p < S * S; p++) {
    if (!on[p] || seen[p]) continue;
    const comp = [p]; seen[p] = 1;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let k = 0; k < comp.length; k++) { const c = comp[k], x = c % S, y = (c / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const t of [x>0?c-1:-1, x<S-1?c+1:-1, y>0?c-S:-1, y<S-1?c+S:-1]) if (t >= 0 && on[t] && !seen[t]) { seen[t] = 1; comp.push(t); } }
    if (comp.length < MIN) continue;
    const qi = ((y0 + y1) / 2 >= Q ? 2 : 0) + ((x0 + x1) / 2 >= Q ? 1 : 0); // 0 TL, 1 TR, 2 BL, 3 BR
    const a = acc[qi];
    a.x0 = Math.min(a.x0, x0); a.y0 = Math.min(a.y0, y0); a.x1 = Math.max(a.x1, x1); a.y1 = Math.max(a.y1, y1);
    if (x0 < Q && x1 >= Q || y0 < Q && y1 >= Q) console.warn(`sheet ${n} item ${qi} crosses a centre line (kept whole)`);
  }
  const boxes = acc.map((a) => [a.x0, a.y0, a.x1 - a.x0 + 1, a.y1 - a.y0 + 1]);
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

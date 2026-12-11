// Label print: the original oxblood logo (assets/logo.png, background removed) given a slight
// cylindrical curve and soft side shading so it reads as printed on the label.
// Output: assets/label-logo.webp/.png (a separate overlay; swap this file to change the label art).
import sharp from 'sharp';
const { data, info } = await sharp('assets/logo.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const SW = info.width, SH = info.height;
const THETA = 0.55;          // half-angle of the wrap (rad): gentle curve
const ARC = 0.035 * SH;      // vertical bow of the rows (px)
const W = SW, H = Math.ceil(SH + ARC);
const out = Buffer.alloc(W * H * 4);
const sample = (x, y, c) => {           // bilinear, premultiplied-safe
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  let acc = 0, accA = 0;
  for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
    const xx = x0 + dx, yy = y0 + dy;
    if (xx < 0 || yy < 0 || xx >= SW || yy >= SH) continue;
    const i = (yy * SW + xx) * 4, a = data[i + 3] / 255;
    accA += a * w; if (c < 3) acc += data[i + c] * a * w;
  }
  return c < 3 ? (accA > 0 ? acc / accA : 0) : accA * 255;
};
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const xn = (x + 0.5) / W * 2 - 1;                             // screen position -1..1
  const s = Math.asin(xn * Math.sin(THETA)) / THETA;            // arc position on the cylinder
  const sx = (s + 1) / 2 * SW - 0.5;
  const sy = y - ARC * (1 - xn * xn);                           // rows bow down in the middle
  const shade = 0.80 + 0.20 * Math.cos(xn * THETA * 1.8);       // soft falloff towards the edges
  const o = (y * W + x) * 4;
  const a = sample(sx, sy, 3);
  out[o + 3] = Math.round(a);
  for (let c = 0; c < 3; c++) out[o + c] = Math.round(sample(sx, sy, c) * shade);
}
const img = sharp(out, { raw: { width: W, height: H, channels: 4 } });
const buf = await img.png().toBuffer();
const trimmed = await sharp(buf).trim({ threshold: 1 }).blur(0.4).png().toBuffer({ resolveWithObject: true });
await sharp(trimmed.data).png().toFile('assets/label-logo.png');
await sharp(trimmed.data).webp({ quality: 92, alphaQuality: 100 }).toFile('assets/label-logo.webp');
console.log('assets/label-logo', trimmed.info.width + 'x' + trimmed.info.height);

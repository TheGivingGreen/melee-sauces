// Fully white nav logo: same alpha (shapes) as assets/logo-white.png, every pixel white.
import sharp from 'sharp';
const { data, info } = await sharp('assets/logo-white.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) { data[i] = data[i + 1] = data[i + 2] = 255; }
const img = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
await img.clone().png().toFile('assets/logo-allwhite.png');
await img.clone().webp({ quality: 92, alphaQuality: 100 }).toFile('assets/logo-allwhite.webp');
console.log('assets/logo-allwhite', info.width + 'x' + info.height);

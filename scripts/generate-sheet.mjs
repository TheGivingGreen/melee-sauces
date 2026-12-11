// One capped Gemini image call per run (no automatic retries). Usage:
//   node scripts/generate-sheet.mjs <n> [--ref path]...
// Reads GEMINI_API_KEY from process.env; never prints it. Every call is tallied in work/calls.json.
import { GoogleGenAI } from '@google/genai';
import fs from 'node:fs';
import sharp from 'sharp';

const MODEL = 'gemini-nano-banana-3';
const KEY_HEX = '#0000FF'; // flat key colour, absent from every planned item
// Official Melee bottle (brand/bottle-ref.png, the larger bottle on the left of that photo).
const BOTTLE = 'exactly one official Melee sauce bottle copied from the larger bottle on the left of the reference photo: a flat rectangular glass flask with rounded shoulders, a short neck and a black ribbed screw cap, with the same cream label printed exactly as in the reference (the MELEE wordmark with the small dripping lotus, a large dripping red lotus below it, and SMALL BATCH SAUCES at the bottom), same shape, proportions, cap and label layout';
const SHEETS = {
  1: { sauce: 'deep red', items: ['red chili peppers', 'garlic cloves', 'red lotus petals'] },
  2: { sauce: 'deep chili red', items: ['red chili peppers', 'lime halves', 'cilantro sprigs'] },
  3: { sauce: 'dark green', items: ['green jalapeno peppers', 'garlic cloves', 'lime halves'] },
  4: { sauce: 'deep red', items: ['habanero peppers', 'mango slices', 'red onion rings'] },
};

const args = process.argv.slice(2);
const n = Number(args[0]);
const refs = args.flatMap((a, i) => (a === '--ref' ? [args[i + 1]] : []));
const s = SHEETS[n];
if (!s) throw new Error('sheet number 1-4 required');
if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY missing');

fs.mkdirSync('work', { recursive: true });
const tallyPath = 'work/calls.json';
const tally = fs.existsSync(tallyPath) ? JSON.parse(fs.readFileSync(tallyPath, 'utf8')) : { total: 0, perSheet: {} };
const used = tally.perSheet[n] || 0;
if (used >= 3) throw new Error(`sheet ${n} already used 3 attempts`);
if (tally.total >= 12) throw new Error('12-image cap reached');

const prompt = [
  'Product photography style cutout sheet, square image laid out as an invisible 2 x 2 grid of four equal cells.',
  `Top-left cell: ${BOTTLE}, filled with ${s.sauce} sauce, standing upright and front facing, the whole bottle including the cap visible.`,
  `Top-right cell: ${s.items[0]}. Bottom-left cell: ${s.items[1]}. Bottom-right cell: ${s.items[2]}.`,
  'Each cell holds exactly one item (a single piece or a small natural cluster) as a separate floating piece, centred in its cell with generous empty space around it; nothing crosses the centre lines and nothing touches the image edges.',
  `Background: one perfectly flat, uniform, pure blue ${KEY_HEX} chroma key colour everywhere, with no gradient, no texture, no shadows, no reflections and no grid lines.`,
  refs.length
    ? 'Even soft studio lighting, sharp focus, realistic. The only text anywhere is the printed bottle label copied from the reference, crisp and legible. No second bottle, no other text, no props, no borders, no hands, no background from the reference photo.'
    : 'Even soft studio lighting, sharp focus, realistic. No text, no letters, no logos, no labels with writing, no props, no borders, no hands.',
  refs.length ? 'The bottle is shown straight on (front facing, not angled), upright, and must match the reference bottle exactly; ignore the smaller bottle and the backdrop in the reference photo.' : '',
].filter(Boolean).join(' ');

const parts = [{ text: prompt }];
for (const r of refs) parts.push({ inlineData: { mimeType: r.endsWith('.png') ? 'image/png' : r.endsWith('.webp') ? 'image/webp' : 'image/jpeg', data: fs.readFileSync(r).toString('base64') } });

const attempt = used + 1;
tally.total += 1; tally.perSheet[n] = attempt;
fs.writeFileSync(tallyPath, JSON.stringify(tally, null, 2));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const t0 = Date.now();
let res;
try {
  res = await ai.models.generateContent({
    model: MODEL,
    contents: [{ role: 'user', parts }],
    config: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '1:1', imageSize: '2K' } },
  });
} catch (e) {
  console.error(`call failed (counted, attempt ${attempt}):`, String(e.message || e).slice(0, 300));
  process.exit(1);
}
const img = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
const usage = res.usageMetadata || {};
fs.appendFileSync('work/api-log.jsonl', JSON.stringify({ sheet: n, attempt, ms: Date.now() - t0, usage, finish: res.candidates?.[0]?.finishReason }) + '\n');
if (!img) { console.error('no image returned', res.candidates?.[0]?.finishReason); process.exit(1); }
const out = `work/sheet-${n}-raw-a${attempt}.png`;
fs.writeFileSync(out, Buffer.from(img.data, 'base64'));
const m = await sharp(out).metadata();
console.log(`sheet ${n} attempt ${attempt}: ${out} ${m.width}x${m.height} ${m.format} alpha=${m.hasAlpha} | calls total ${tally.total} | usage ${JSON.stringify(usage)}`);
fs.writeFileSync(`work/sheet-${n}-prompt-a${attempt}.txt`, prompt);

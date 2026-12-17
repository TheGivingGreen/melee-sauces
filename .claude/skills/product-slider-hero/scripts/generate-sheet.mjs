// One capped Gemini image call per run (no automatic retries).
// Usage: node scripts/generate-sheet.mjs <n> [--ref brand/bottle-ref.png]... [--config sheets.config.json]
// Reads GEMINI_API_KEY from process.env and never prints it. Every call (even a failed one) is
// tallied in work/calls.json against the caps in the config, so retries can never loop.
import { GoogleGenAI } from '@google/genai';
import fs from 'node:fs';
import sharp from 'sharp';

const args = process.argv.slice(2);
const n = String(Number(args[0]));
const refs = args.flatMap((a, i) => (a === '--ref' ? [args[i + 1]] : []));
const cfgPath = args.includes('--config') ? args[args.indexOf('--config') + 1] : 'sheets.config.json';
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const MODEL = cfg.model || 'gemini-nano-banana-3';
const KEY_HEX = cfg.keyHex || '#0000FF'; // flat key colour; must not appear in any item
const PER = cfg.maxAttemptsPerSheet ?? 3, TOTAL = cfg.maxCallsTotal ?? 12;
const s = cfg.sheets[n];
if (!s) throw new Error(`sheet ${n} not in ${cfgPath}`);
if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY missing from the environment');

fs.mkdirSync('work', { recursive: true });
const tallyPath = 'work/calls.json';
const tally = fs.existsSync(tallyPath) ? JSON.parse(fs.readFileSync(tallyPath, 'utf8')) : { total: 0, perSheet: {} };
const used = tally.perSheet[n] || 0;
if (used >= PER) throw new Error(`sheet ${n} already used ${PER} attempts`);
if (tally.total >= TOTAL) throw new Error(`${TOTAL}-call cap reached`);

const product = s.product || cfg.product; // e.g. "a flat glass flask with a black cap and a plain cream label with no text"
const prompt = [
  'Product photography style cutout sheet, square image laid out as an invisible 2 x 2 grid of four equal cells.',
  `Top-left cell: ${product}${s.fill ? `, filled with ${s.fill}` : ''}, standing upright and front facing, the whole product including the cap visible.`,
  `Top-right cell: ${s.items[0]}. Bottom-left cell: ${s.items[1]}. Bottom-right cell: ${s.items[2]}.`,
  'Each cell holds exactly one item (a single piece or a small natural cluster) as a separate floating piece, centred in its cell with generous empty space around it; nothing crosses the centre lines and nothing touches the image edges.',
  `Background: one perfectly flat, uniform, pure blue ${KEY_HEX} chroma key colour everywhere, with no gradient, no texture, no shadows, no reflections and no grid lines.`,
  refs.length
    ? 'Even soft studio lighting, sharp focus, realistic. The only text anywhere is the printed label copied from the reference, crisp and legible. No second product, no other text, no props, no borders, no hands, no background from the reference photo.'
    : 'Even soft studio lighting, sharp focus, realistic. No text, no letters, no logos, no labels with writing, no props, no borders, no hands.',
  refs.length ? `The product is shown straight on, upright, and must match the reference exactly${cfg.refNote ? `; ${cfg.refNote}` : ''}.` : '',
].filter(Boolean).join(' ');

const mime = (r) => (r.endsWith('.png') ? 'image/png' : r.endsWith('.webp') ? 'image/webp' : 'image/jpeg');
const parts = [{ text: prompt }, ...refs.map((r) => ({ inlineData: { mimeType: mime(r), data: fs.readFileSync(r).toString('base64') } }))];

const attempt = used + 1;
tally.total += 1; tally.perSheet[n] = attempt; // count before calling, so a crash still counts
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
fs.writeFileSync(`work/sheet-${n}-prompt-a${attempt}.txt`, prompt);
const m = await sharp(out).metadata();
console.log(`sheet ${n} attempt ${attempt}: ${out} ${m.width}x${m.height} alpha=${m.hasAlpha} | calls ${tally.total}/${TOTAL} | usage ${JSON.stringify(usage)}`);

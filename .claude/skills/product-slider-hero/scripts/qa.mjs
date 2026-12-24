// QA: screenshots + layout checks + collision check for every slide at 4 sizes.
// Run from the project folder: PW=$(npm root -g)/playwright node scripts/qa.mjs
// Expects the DOM and globals of assets/slider-template.html (#logo, #tabs, .account, #shop, #prev, #next,
// .slide .frame .word .piece .layer-corner, OSWALD_700, inkWidth). Writes qa/*.png and qa/report.json.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
import fs from 'node:fs';
const url = 'file://' + process.cwd() + '/index.html';
const VIEWS = [['desktop', 1440, 900], ['phone', 390, 844], ['small', 360, 640], ['landscape', 844, 390]];
fs.mkdirSync('qa', { recursive: true });
const browser = await chromium.launch();
const report = {};
for (const [name, w, h] of VIEWS) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const requests = []; page.on('request', (r) => requests.push(r.url()));
  await page.goto(url);
  await page.waitForTimeout(2000);
  const checks = await page.evaluate(() => {
    const r = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
    const overlap = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
    const vw = innerWidth, vh = innerHeight;
    const logo = r(document.getElementById('logo')), tabs = r(document.getElementById('tabs')), acc = r(document.querySelector('.account'));
    const ctrls = ['#prev', '#next', '#shop', '#logo', '.account'].map((s) => [s, r(document.querySelector(s))]);
    const offscreen = ctrls.filter(([, b]) => b.l < 0 || b.t < 0 || b.r > vw || b.b > vh).map(([s]) => s);
    const tabRects = [...document.querySelectorAll('#tabs button')].map(r);
    const tabsOff = tabRects.some((b) => b.l < 0 || b.r > vw);
    const u = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u'));
    const frame = document.querySelector('.slide.is-current .frame').getBoundingClientRect();
    const toDesign = (b) => ({ x: (b.left - frame.left) / u, y: (b.top - frame.top) / u, w: b.width / u, h: b.height / u });
    const product = toDesign(document.querySelector('.slide.is-current .product').getBoundingClientRect());
    const word = document.querySelector('.slide.is-current .word');
    const words = [...document.querySelectorAll('.word')].map((wd) => {
      const b = wd.getBoundingClientRect(); return { text: wd.textContent, size: parseFloat(wd.style.fontSize).toFixed(1), track: wd.style.letterSpacing, l: Math.round(b.left), r: Math.round(b.right) };
    });
    return {
      scrollX: document.documentElement.scrollWidth > vw || document.body.scrollWidth > vw,
      logoTabs: overlap(logo, tabs), tabsAccount: overlap(tabs, acc), offscreen, tabsOff,
      tabGap: getComputedStyle(document.getElementById('tabs')).columnGap, tabSize: getComputedStyle(document.getElementById('tabs')).fontSize,
      u: u.toFixed(4), product: { x: product.x.toFixed(1), y: product.y.toFixed(1), w: product.w.toFixed(1), h: product.h.toFixed(1), cx: (product.x + product.w / 2).toFixed(1) },
      wordTop: parseFloat(word.style.top).toFixed(1), words,
      collisions: (() => {
        // every piece on every slide vs the fixed UI and the word's ink box (cap band x ink width)
        const ui = { logo: r(document.getElementById('logo')), account: r(document.querySelector('.account')), shop: r(document.getElementById('shop')),
          prev: r(document.getElementById('prev')), next: r(document.getElementById('next')),
          tabs: (() => { const t = [...document.querySelectorAll('#tabs button')].map(r); return { l: Math.min(...t.map((b) => b.l)), r: Math.max(...t.map((b) => b.r)), t: Math.min(...t.map((b) => b.t)), b: Math.max(...t.map((b) => b.b)) + 6 }; })() };
        const out = [];
        document.querySelectorAll('.slide').forEach((slide, si) => {
          const fr = slide.querySelector('.frame').getBoundingClientRect();
          const wd = slide.querySelector('.word'), F = parseFloat(wd.style.fontSize), track = parseFloat(wd.style.letterSpacing);
          const ink = inkWidth(wd.textContent, F, track).ink;
          const word = { l: fr.left + (720 - ink / 2) * u, r: fr.left + (720 + ink / 2) * u, t: fr.top + (403.5 - OSWALD_700.cap * F / 2) * u, b: fr.top + (403.5 + OSWALD_700.cap * F / 2) * u };
          slide.querySelectorAll('.piece').forEach((pc, pi) => {
            const b0 = r(pc); const corner = !!pc.closest('.layer-corner');
            // bob adds +-7 design px vertically
            const b = { l: b0.l, r: b0.r, t: b0.t - 7 * u, b: b0.b + 7 * u };
            const vis = { l: Math.max(b.l, 0), r: Math.min(b.r, vw), t: Math.max(b.t, 0), b: Math.min(b.b, vh) };
            if (vis.r <= vis.l || vis.b <= vis.t) return; // off screen
            for (const [k, ub] of Object.entries(ui)) if (overlap(b, ub)) out.push(`product ${si + 1} piece ${pi + 1}${corner ? ' (blurred corner)' : ''} x ${k}`);
            if (!corner && overlap(b, word)) {
              const ox = Math.min(b.r, word.r) - Math.max(b.l, word.l), oy = Math.min(b.b, word.b) - Math.max(b.t, word.t);
              out.push(`product ${si + 1} piece ${pi + 1} x word (${Math.round(100 * ox * oy / ((b.r - b.l) * (b.b - b.t)))}% of piece)`);
            }
          });
        });
        return out;
      })(),
      fontsOk: document.fonts.check('700 100px Oswald') && document.fonts.check('500 20px Poppins'),
      loading: document.documentElement.classList.contains('is-loading'),
    };
  });
  checks.errors = errors;
  checks.externalRequests = requests.filter((u) => !u.startsWith('file://'));
  report[name] = checks;
  await page.screenshot({ path: `qa/${name}-${w}x${h}-product-1.png` });
  // other products via keyboard (pauses autoplay)
  const slides = await page.locator('.slide').count();
  for (let i = 2; i <= slides; i++) {
    await page.keyboard.press('ArrowRight');
    if (i === 2) { await page.waitForTimeout(600); await page.screenshot({ path: `qa/${name}-${w}x${h}-wipe-mid.png` }); await page.waitForTimeout(700); }
    else await page.waitForTimeout(1300);
    await page.screenshot({ path: `qa/${name}-${w}x${h}-product-${i}.png` });
  }
  await page.close();
}
await browser.close();
fs.writeFileSync('qa/report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));

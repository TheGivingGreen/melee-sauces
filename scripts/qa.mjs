// QA: screenshots + layout checks. Run: PW=$(npm root -g)/playwright node scripts/qa.mjs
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
    const bottle = toDesign(document.querySelector('.slide.is-current .bottle').getBoundingClientRect());
    const word = document.querySelector('.slide.is-current .word');
    const words = [...document.querySelectorAll('.word')].map((wd) => {
      const b = wd.getBoundingClientRect(); return { text: wd.textContent, size: parseFloat(wd.style.fontSize).toFixed(1), track: wd.style.letterSpacing, l: Math.round(b.left), r: Math.round(b.right) };
    });
    return {
      scrollX: document.documentElement.scrollWidth > vw || document.body.scrollWidth > vw,
      logoTabs: overlap(logo, tabs), tabsAccount: overlap(tabs, acc), offscreen, tabsOff,
      tabGap: getComputedStyle(document.getElementById('tabs')).columnGap, tabSize: getComputedStyle(document.getElementById('tabs')).fontSize,
      u: u.toFixed(4), bottle: { x: bottle.x.toFixed(1), y: bottle.y.toFixed(1), w: bottle.w.toFixed(1), h: bottle.h.toFixed(1), cx: (bottle.x + bottle.w / 2).toFixed(1) },
      wordTop: parseFloat(word.style.top).toFixed(1), words,
      fontsOk: document.fonts.check('700 100px Oswald') && document.fonts.check('500 20px Poppins'),
      loading: document.documentElement.classList.contains('is-loading'),
    };
  });
  checks.errors = errors;
  checks.externalRequests = requests.filter((u) => !u.startsWith('file://'));
  report[name] = checks;
  await page.screenshot({ path: `qa/${name}-${w}x${h}-sauce-1.png` });
  // other sauces via keyboard (pauses autoplay)
  for (let i = 2; i <= 4; i++) {
    await page.keyboard.press('ArrowRight');
    if (i === 2) { await page.waitForTimeout(600); await page.screenshot({ path: `qa/${name}-${w}x${h}-wipe-mid.png` }); await page.waitForTimeout(700); }
    else await page.waitForTimeout(1300);
    await page.screenshot({ path: `qa/${name}-${w}x${h}-sauce-${i}.png` });
  }
  await page.close();
}
await browser.close();
fs.writeFileSync('qa/report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));

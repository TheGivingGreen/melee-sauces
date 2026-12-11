# Melee Sauces: sauce slider hero

A single-screen landing hero for Melee Sauces (Small Batch Sauces). It's a full-viewport slider with four sauces. Each sauce floods the screen with its own colour. A giant white sauce word sits behind a centred bottle, and ingredient pieces float at different depths, with two blurred corner pieces. Changing sauce plays the measured 970 ms panel wipe with parallax. It's one `index.html` with inline CSS and vanilla JS. There are no frameworks and no build step. The full spec is in [`BRIEF.md`](BRIEF.md).

## Open it locally

```bash
open index.html            # macOS
xdg-open index.html        # Linux
```

Or serve the folder, for example with `npx serve .`. Every image and font loads from `./assets` and `./fonts`. There are no external requests.

## What was built

- `index.html`: the slider. The **one config array `SAUCES`** at the top of the script holds each sauce's name, giant word, backdrop hex, sheet file, ingredient labels, measured crop boxes, bottle placement and piece layout. Renaming or recolouring a sauce means editing that array only.
- Brand colours and fonts live only in CSS custom properties in `:root`: `--oxblood`, `--chili`, `--white`, `--ink`, `--font-display`, `--font-ui`, `--font-wordmark`, plus the two shadow tints.
- Fonts are self-hosted latin WOFF2 in `./fonts` with `font-display: swap`:
  - **Oswald 700** is the giant word (`--font-display`). It's kept because the word-placement metrics depend on it.
  - **Poppins 500/600** is the nav, tabs, Cart/Register and SHOP NOW (`--font-ui`), per the brand. The brief's base text said Oswald here, and the brand fill-in overrides it.
  - **Alfa Slab One** is only the text-wordmark fallback.
- Logo: `assets/logo-white.webp`, a cleaned copy of `brand/logo-white.png` (white MELEE with the Chili Red lotus and tagline), on every slide. `brand/logo.png` is kept for white or cream backgrounds only. Neither mark was redrawn or recoloured. The cleanup only removed background, snapped stray fringe pixels to their own shape's colour, and anti-aliased the hard edge.
- Behaviour:
  - autoplay every 2.6 s, pausing for 6 s after any click, key or swipe
  - tabs, arrows, ArrowLeft/ArrowRight and swipe/drag (45 px)
  - an opening sequence with a 3 s failsafe
  - a phone layout at 820 px or narrower, or whenever the viewport is taller than wide
  - reduced motion: no bob, instant swaps, no opening sequence

### Oswald 700 metrics (measured in Chromium)

| Value | Poppins (brief) | Oswald 700 (used) |
|---|---|---|
| Cap height / font size | 0.698 | **0.8125** |
| Baseline offset at line-height 1 / font size | 0.85 | **0.952** |

Every word is centred on the cap line at design y 403.5.

## Image generation

| | |
|---|---|
| Model | `gemini-nano-banana-3` via `@google/genai`. The demolab skill wasn't installed, so I made the calls directly with my own retry cap. |
| API calls | **4** (one per sheet, no retries; cap was 12) |
| Output | 2048 × 2048 JPEG on a flat blue `#0000FF` key. The model returned no alpha, so the background was keyed out with `sharp`. |
| Tokens | 4,273 input, 6,720 image output, 3,381 thinking |
| Cost | **About $0.80–$0.90 (estimated).** Google publishes no per-image price for this model. The estimate uses Gemini 3 Pro Image rates (about $120 per 1M image-output tokens). Check the actual charge in Google AI Studio billing. |

- Sheet 1 was generated from text alone. Sheets 2–4 used sheet 1's bottle as a reference image, so all four bottles match.
- Keying (`scripts/key-sheet.mjs`): blue-excess and blue-ratio alpha, un-mixing of partial pixels, rim despill and a 1 px choke. The edges were checked zoomed on every backdrop with no visible fringe (`qa/sheet-edges-zoom.png`).
- Raw outputs, prompts and the API log are in `work/`, which is gitignored.

### Measured crop boxes `[x, y, width, height]` in sheet px

Each box is the tight alpha bounds per quadrant (alpha > 24, specks under 300 px ignored). Previews are in `qa/sheet-N-boxes.png`, and the data is in `assets/boxes.json` and the `SAUCES` array.

| Sheet | Item 0: bottle | Item 1 (top-right) | Item 2 (bottom-left) | Item 3 (bottom-right) |
|---|---|---|---|---|
| Sauce 1 | [323, 140, 379, 762] | red chili peppers: [1202, 314, 691, 400] | garlic cloves: [225, 1328, 600, 401] | red lotus petals: [1178, 1350, 716, 371] |
| Sauce 2 | [323, 140, 379, 763] | red chili peppers: [1210, 308, 652, 431] | lime halves: [216, 1349, 592, 406] | cilantro sprigs: [1254, 1354, 569, 396] |
| Sauce 3 | [325, 138, 374, 754] | green jalapeños: [1150, 293, 772, 439] | garlic cloves: [175, 1334, 665, 406] | lime halves: [1221, 1346, 627, 410] |
| Sauce 4 | [324, 139, 375, 754] | habanero peppers: [1209, 314, 654, 397] | mango slices: [177, 1379, 669, 334] | red onion rings: [1240, 1405, 592, 283] |

Bottles render about 296 design px wide × 595 tall (w = 595 × bw / bh), centred at x 704 for Sauce 1 and 705 for the rest. The piece positions are the brief's starting layouts, unchanged. QA showed no overlaps that needed tuning.

## Contrast (white text on each backdrop)

| Sauce | Backdrop | White | Result | Chili Red lotus in the logo |
|---|---|---|---|---|
| MELEE OG SAUCE | #8F1522 | 9.14:1 | Passes AA and AAA | 2.07:1 |
| SAUCE TWO | #B3202E | 6.64:1 | Passes AA, and AAA for large text | 1.50:1 |
| SAUCE THREE | #3E5A2E | 7.76:1 | Passes AA and AAA | 1.76:1 |
| SAUCE FOUR | #5A2340 | 12.01:1 | Passes AA and AAA | 2.72:1 |

No backdrop fails for white text. The Chili Red lotus and tagline inside the white logo are low-contrast on all four backdrops, and lowest on SAUCE TWO's deep chili. The white MELEE carries legibility, but keep this in mind when picking final hexes.

## QA

Screenshots are in `./qa` at 1440 × 900, 390 × 844, 360 × 640 and 844 × 390 (short landscape). Each size has every sauce plus a mid-wipe frame. Checks are in `qa/report.json`, and the script is `scripts/qa.mjs`.

- **At 1440 × 900:**
  - The bottle measures design x 556, y 138, 295.9 × 595, centred at 704.
  - OG is at 445 px.
  - The long placeholder names shrink to fit 1400 design px of ink, with tracking at -0.035em.
- **At every size:** no sideways scroll, every control on screen, no console errors, and no external requests.
- **Wipe timing:** 970 ms, measured at 988 ms including one frame of polling. Coverage goes 3.6% at 238 ms, 21% at 505 ms, 86% at 638 ms and 97.5% at 904 ms (slow, fast, soft).
- **Controls:** autoplay cycles 1 → 2 → 3 → 4 → 1, pauses for 6 s after a click, then resumes. Swipe, the arrow keys, the tabs and reduced motion were all verified.
- **Tabs, phone:** the four placeholder names in Poppins don't fit one row at 15 px with a 22 px gap on 390 or 360 px screens. The script tightens the gap to 10 px and scales the tab text down to fit, to about 12 px at 390 and 11 px at 360. Shorter real names will restore the full size.
- **Tabs, short landscape (844 × 390):** `--n` bottoms out at 0.5 px as specified, so the tabs are 10.5 px and the gap is tightened to 44 px.

## Swap before launch

Everything below is a STAND-IN or placeholder.

- [ ] **Sauce names:** SAUCE TWO, SAUCE THREE, SAUCE FOUR (placeholder). Their giant words are the same placeholders.
- [ ] **Backdrop colours:** #B3202E, #3E5A2E and #5A2340 are stand-ins. #8F1522 is the Oxblood brand colour. Ozzie or his friend picks the finals.
- [ ] **Ingredients on every sheet**, all STAND-IN:
  - Sauce 1: red chili peppers, garlic cloves, red lotus petals
  - Sauce 2: red chili peppers, lime halves, cilantro sprigs
  - Sauce 3: green jalapeños, garlic cloves, lime halves
  - Sauce 4: habanero peppers, mango slices, red onion rings
- [ ] **Bottle:** a generated stand-in (flat glass flask, short neck, black cap, plain cream label with no text). There are no real product photos yet. Add `brand/bottle-1.jpg` through `bottle-4.jpg`, regenerate with `--ref`, then re-run `scripts/key-sheet.mjs` and `scripts/measure-boxes.mjs` and paste the new boxes into `SAUCES`.
- [ ] **Sauce fill colour in each bottle:** stand-in. The sheets show deep red for 1, 2 and 4 and dark green for 3. Sheet 4 was asked for orange and came back red. It was kept rather than spend a retry.
- [ ] **Giant-word font:** Oswald 700. Swap to Berry Juice (Kittl) through `--font-display` once a licensed web font file exists. Then re-measure the two metrics above and update `OSWALD_700` in the script.
- [ ] **Links:** Cart, Register, SHOP NOW and the logo all point to `#`.

## Decisions for Ozzie

1. The final names and backdrop hexes for Sauces 2–4, and their real ingredients.
2. Whether the low-contrast Chili Red lotus in the white logo is acceptable on the red backdrops, or whether a one-colour white logo is wanted for the slider.
3. Shorter tab labels, if you want full-size tabs on phones. This only applies if the real names are as long as the placeholders.
4. Berry Juice for the giant word. This needs a web-licensed WOFF2.

## Scripts

All scripts are run from the project folder. `GEMINI_API_KEY` comes from the environment and is never printed.

| Script | Purpose |
|---|---|
| `scripts/generate-sheet.mjs <n> [--ref img]` | One capped Gemini call per run, at most 3 per sheet and 12 total. Every call is tallied in `work/calls.json`. |
| `scripts/key-sheet.mjs raw.png assets/sheet-n.webp` | Blue-key removal and a 2048² WebP with alpha |
| `scripts/measure-boxes.mjs` | Crop boxes, written to `assets/boxes.json` and `qa/sheet-N-boxes.png` |
| `scripts/logo-cleanup.mjs`, `scripts/logo-white-cleanup.mjs` | Logo background and edge cleanup |
| `PW=$(npm root -g)/playwright node scripts/qa.mjs` | QA screenshots and checks |

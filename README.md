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
- **Nav logo:** `assets/logo-allwhite.webp` on every slide. It's a fully white variant (white MELEE, lotus and tagline), made from the cleaned `brand/logo-white.png` by keeping its exact alpha shapes and setting every pixel white (`scripts/logo-allwhite.mjs`). The red lotus was dropping to 1.5:1 on Sauce Two. The logo is 25% larger than the brief: 64n on desktop and 42.5 px on phones. To make room on phones, the header is 44 px tall and the tab row moved from 52 px to 66 px.
  - `brand/logo-white.png` and `brand/logo.png` stay in `brand/` for other uses. Cleaned copies are in `assets/logo-white.*` and `assets/logo.*`.
- **Bottle:** the official Melee bottle from `brand/bottle-ref.png` (the larger bottle on the left of that photo). It's a flat glass flask with a short neck, a black ribbed cap and the printed cream label (MELEE with the small dripping lotus, a large dripping lotus, SMALL BATCH SAUCES). Every sheet was regenerated with that photo as the reference, so the label is part of the bottle image.
- **Label-print overlay: off** (`LABEL_ART.src = ''`), because the printed label on the regenerated bottles is crisp and readable. The overlay code and `assets/label-logo.webp` (the curved, shaded oxblood logo from `scripts/label-logo.mjs`) are kept. Set `LABEL_ART.src = 'assets/label-logo.webp'` to bring it back. Label rectangles are still measured per sheet (`scripts/measure-labels.mjs`, `assets/labels.json`, and `label` in `SAUCES`).
- **Ingredient pieces** are drawn 20% larger than the brief's widths (`PIECE_SCALE = 1.2`), scaled about each piece's centre. Blur and rotation are unchanged.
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
| API calls | **8** in total, all succeeding first time (cap 12). Round 1 made 4 with the stand-in bottle. Round 2 made 4 with the official bottle reference, one per sheet. |
| Output | 2048 × 2048 JPEG on a flat blue `#0000FF` key. The model returned no alpha, so the background was keyed out with `sharp`. |
| Tokens | 10,103 input, 13,636 image output, 9,625 thinking (all 8 calls) |
| Cost | **About $1.75 for all 8 calls (estimated).** Google publishes no per-image price for this model. The estimate uses Gemini 3 Pro Image rates (about $120 per 1M image-output tokens). Check the actual charge in Google AI Studio billing. |

- The current sheets (round 2) were each generated with `brand/bottle-ref.png` as the reference, so all four bottles match the official one. Round 1's stand-in-bottle raws are kept in `work/` as `*-a1.png`.
- Keying (`scripts/key-sheet.mjs`): blue-excess and blue-ratio alpha, un-mixing of partial pixels, rim despill and a 1 px choke. The edges were checked zoomed on every backdrop with no visible fringe (`qa/sheet-edges-zoom.png`).
- Raw outputs, prompts and the API log are in `work/`, which is gitignored.

### Measured crop boxes `[x, y, width, height]` in sheet px

Each box is the tight bounds of the connected item pixels (alpha > 24, specks under 300 px ignored), assigned to the quadrant that holds the item's centre. Sheet 3's bottle base crosses the horizontal centre line by about 12 px, and this keeps it whole. It doesn't overlap the garlic below. Previews are in `qa/sheet-N-boxes.png`, and the data is in `assets/boxes.json` and the `SAUCES` array.

| Sheet | Item 0: bottle | Item 1 (top-right) | Item 2 (bottom-left) | Item 3 (bottom-right) |
|---|---|---|---|---|
| Sauce 1 | [254, 93, 516, 841] | red chili peppers: [1202, 291, 668, 442] | garlic cloves: [210, 1327, 619, 415] | red lotus petals: [1196, 1305, 680, 476] |
| Sauce 2 | [235, 96, 571, 925] | red chili peppers: [1198, 282, 678, 482] | lime halves: [205, 1309, 613, 455] | cilantro sprigs: [1253, 1276, 546, 520] |
| Sauce 3 | [230, 112, 566, 924] | green jalapeños: [1129, 340, 815, 489] | garlic cloves: [179, 1354, 689, 469] | lime halves: [1173, 1359, 725, 475] |
| Sauce 4 | [258, 102, 511, 828] | habanero peppers: [1186, 331, 716, 399] | mango slices: [156, 1381, 694, 338] | red onion rings: [1225, 1381, 622, 311] |

Bottles render **480 design px tall** and about 290–296 wide (w = 480 × bw / bh), with the top at y 138 as in the brief. The brief's 595 px made the official flask 365 px wide, and it hid most of the giant word. At 500 px the O of OG still showed only a sliver, so 480 was used, which reads on both sides. The under-bottle floor shadow moved up to sit at the new base: [720, 593, 270, 26] instead of the brief's [720, 708, 320, 30], centred at x 704 for Sauce 1 and 705 for the rest. The piece positions are the brief's starting layouts, with these changes after the 1.2× scale-up:

| Sauce | Piece | Brief | Now | Why |
|---|---|---|---|---|
| 1 | Garlic, top-left | x 383 | x 355 | Cleared the O |
| 1 | Lotus, upper right | x 960 | x 992 | Cleared the G |
| 1 | Garlic, lower right | 968, 590 | 985, 600 | Cleared the G |
| 2 | Lime, top-left (mirrored) | x 376 | x 333 | Cleared the 02 |
| 3 | Jalapeños, top-left | x 387 | x 359 | Cleared the 03 |
| 3 | Limes, lower right | x 950 | x 958 | Cleared the 03 |
| 4 | Habaneros, top-left | x 372 | x 347 | Cleared the 04 |
| 4 | Mango, upper right | x 955 | x 964 | Cleared the 04 |
| 4 | Mango, lower right | x 962 | x 967 | Cleared the 04 |
| 1–4 | Blurred top-right corner piece | y 30–40 | y 110–115 | Sat under Cart / Register |

## Contrast (white text on each backdrop)

| Sauce | Backdrop | White | Result | Chili Red lotus in the logo |
|---|---|---|---|---|
| MELEE OG SAUCE | #8F1522 | 9.14:1 | Passes AA and AAA | 2.07:1 |
| SAUCE 2 (placeholder) | #B3202E | 6.64:1 | Passes AA, and AAA for large text | 1.50:1 |
| SAUCE 3 (placeholder) | #3E5A2E | 7.76:1 | Passes AA and AAA | 1.76:1 |
| SAUCE 4 (placeholder) | #5A2340 | 12.01:1 | Passes AA and AAA | 2.72:1 |

No backdrop fails for white text. The nav logo is now fully white, so it has the same contrast as the white column. The Chili Red column applies to the two-colour `brand/logo-white.png`, which is no longer used in the slider.

## QA

Screenshots are in `./qa` at 1440 × 900, 390 × 844, 360 × 640 and 844 × 390 (short landscape). Each size has every sauce plus a mid-wipe frame. Checks are in `qa/report.json`, and the script is `scripts/qa.mjs`.

- **At 1440 × 900:**
  - The bottle measures design x 556.7, y 138, 294.5 × 480, centred at 704.
  - OG is at 445 px.
  - The placeholder giant words 02, 03 and 04 use the same rule as OG and also render at 445 px with 0.005em tracking. The long-word rule (shrink to fit 1400 design px of ink, tracking -0.035em) is still in the code for real names that need it.
- **At every size:** no sideways scroll, every control on screen, no console errors, and no external requests.
- **Collision check** (in `scripts/qa.mjs`, all slides, all four sizes, including the ±7 px bob): no piece touches the logo, tabs, Cart/Register, SHOP NOW or the arrows. No Sauce 1 piece touches the OG ink box.
  - With the 480 px official bottle and the short placeholder words, no piece touches any word on any slide at any of the four sizes. No new nudges were needed.
  - Like OG, the two-character words 02, 03 and 04 are wider than the bottle, so they show on both sides of it. Single digits were tried first and hid almost entirely behind the bottle.
  - This goes away with short real names, as with OG. If the final names stay long, the pieces for Sauces 2–4 will need re-laying out.
- **Wipe timing:** 970 ms, measured at 988 ms including one frame of polling. Coverage goes 3.6% at 238 ms, 21% at 505 ms, 86% at 638 ms and 97.5% at 904 ms (slow, fast, soft).
- **Controls:** autoplay cycles 1 → 2 → 3 → 4 → 1, pauses for 6 s after a click, then resumes. Swipe, the arrow keys, the tabs and reduced motion were all verified.
- **Tabs, phone:** with the short placeholder tab names, the tabs are full size (15 px) at 390 px, with the gap tightened from 22 to about 15 px. At 360 px the gap is 10 px and the text 14.3 px. The script only tightens when the row wouldn't fit.
- **Tabs, short landscape (844 × 390):** `--n` bottoms out at 0.5 px as specified, so the tabs are 10.5 px and the gap is tightened to 44 px.

## Swap before launch

Everything below is a STAND-IN or placeholder.

- [ ] **Sauce names (PLACEHOLDER):** tabs SAUCE 2, SAUCE 3, SAUCE 4, giant words 02, 03, 04. Sauce 1 is final: MELEE OG SAUCE, giant word OG.
- [ ] **Backdrop colours:** #B3202E, #3E5A2E and #5A2340 are stand-ins. #8F1522 is the Oxblood brand colour. Ozzie or his friend picks the finals.
- [ ] **Ingredients on every sheet**, all STAND-IN:
  - Sauce 1: red chili peppers, garlic cloves, red lotus petals
  - Sauce 2: red chili peppers, lime halves, cilantro sprigs
  - Sauce 3: green jalapeños, garlic cloves, lime halves
  - Sauce 4: habanero peppers, mango slices, red onion rings
- [x] **Bottle:** now the official Melee bottle, generated from `brand/bottle-ref.png`. Generated product images still aren't photographs. When real per-sauce photos exist, add `brand/bottle-1.jpg` through `bottle-4.jpg`, regenerate with `--ref`, then re-run `scripts/key-sheet.mjs` and `scripts/measure-boxes.mjs` and paste the new boxes into `SAUCES`.
- [ ] **Sauce fill colour in each bottle:** stand-in. The sheets show deep red for 1, 2 and 4 and dark green for 3. Sheet 4 is deep red, kept as it was.
- [ ] **Giant-word font:** Oswald 700. Swap to Berry Juice (Kittl) through `--font-display` once a licensed web font file exists. Then re-measure the two metrics above and update `OSWALD_700` in the script.
- [ ] **Links:** Cart, Register, SHOP NOW and the logo all point to `#`.

## Decisions for Ozzie

1. The final names and backdrop hexes for Sauces 2–4, and their real ingredients.
2. Giant words for Sauces 2–4. Two or more characters (like OG or 02) show on both sides of the bottle. A single character hides behind it, and very long words fill the frame and sit behind the floating pieces. If a real word is a different width, re-run the collision check (`scripts/qa.mjs`) and nudge any piece it flags.
3. Real tab names. If the four names together run much longer than the current ones, the phone tabs will shrink to fit.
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

## GitHub Pages

All asset and font paths are relative (`assets/…`, `fonts/…`), and a `.nojekyll` file is included, so the page works from a Pages subpath such as `https://<user>.github.io/melee-sauces/`. Pages is not turned on yet. See the note in the last handoff.

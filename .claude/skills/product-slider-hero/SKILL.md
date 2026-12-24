---
name: product-slider-hero
description: Build or keep iterating on a full-screen product slider hero for any brand's landing page. Each product floods the screen with its own colour, a giant word sits behind a centred product cutout, accent pieces (parts, materials, accessories or ingredients) float around it in parallax, and slides change with a measured panel wipe. The skill covers one-time setup, a fill-in brief, approval and budget gates, Gemini-generated cutout sheets with chroma-key removal, measured CSS crops, a single-file HTML/CSS/JS build, Playwright QA with collision checks, and git/GitHub steps. Use it whenever someone wants a product showcase hero, a product or variant slider, a landing page that shows off a product line, floating product shots, or AI-generated product cutouts for a website, for anything from food and drinks to equipment, tools or apparel. Also use it to keep working on a slider built this way (swap names, colours, products or pieces, resize, regenerate sheets, rerun QA), even if they don't say "slider" or "skill".
---

# Product slider hero

This turns a brand's logo, a product photo and a short fill-in brief into a polished single-file product slider, with generated product imagery, at a capped image cost. The approach is that the owner decides and you measure: nothing about the brand gets invented, every number comes from a measurement, and every spend waits for a "go".

Each client gets their own project and repo. Never build a new brand inside another client's project, and never carry one client's names, colours, images or copy into another's.

## Pick the mode first

- **New build:** a fresh brand or project. Run Setup, then Phases 1 to 6 in order.
- **Continue or iterate:** the project already has an `index.html`, a product config array, `scripts/` and `qa/`. Skip setup and jump to the phase the change touches:
  - **rename, recolour or new word** → edit the config array, then Phase 5 (QA)
  - **new product photo, pieces or variant** → Phase 2 (regenerate only the affected sheets), then 3, 4 and 5
  - **resize the product or pieces** → edit the config, then Phase 5 and nudge whatever collides
  - **new logo** → the logo step in Phase 2, then Phase 5

  Read the project's README first. Its "Swap before launch" and "Decisions" lists are the to-do list. Keep the project's own names (an older build may call its config array something else) and use the project's own `scripts/` if they exist; otherwise copy this skill's.

## Setup (one time, new build)

Walk the owner through this. Do the parts you can do yourself, and only ask for the parts that need them.

1. **Project folder** with git, one per client. In a cloud session the repo usually already exists: skip `git init` and `gh repo create`, and develop on the session branch.
2. **`brand/` folder** with:
   - `logo.png` for light backgrounds
   - `logo-white.png` for dark backdrops, if they have one
   - the product reference: `product-ref.png` (one official photo) or `product-1..N.jpg` (one per product)
3. **Gemini key** in the environment as `GEMINI_API_KEY`. Locally this means a `.env` line used with `node --env-file=.env`; in a cloud session it's an environment variable or secret. Rules:
   - The owner never pastes the key into chat.
   - Read it from `process.env` only.
   - Never print, log or commit it.
4. **Dependencies:** `npm init -y`, then set `"type": "module"` and `"private": true`, and `npm i @google/genai sharp`. Playwright is usually installed globally; find it with `npm root -g`.
5. **GitHub CLI** logged in (`gh auth status`). If it isn't, the owner runs `gh auth login` themselves. Never ask for a token.
6. **`.gitignore` first:** `.env`, `.env.*`, `node_modules/`, `work/`, `*-raw.png`, `*.raw.png`, `*.log`. Commit it before anything else.
7. **Fill-in block:** show `references/fill-in-template.md` and get it filled in. Bracketed gaps stay visible as placeholders.

## House rules (they hold in every phase)

- **Never invent brand facts:** names, specs, materials, ingredients, taglines, prices, label text or history. A missing fact stays a visible `[PLACEHOLDER]` and gets listed in the README.
- **Never redraw or recolour the logo mark.** Only remove its background and clean its edges.
- **Every image is generated or supplied for this project and served locally.** No stock, hotlinks or third-party CDNs.
- **Before every commit:** run `git status` and `git check-ignore .env`. Confirm `.env` is ignored and not staged.
- **Local only:** no deploys, Netlify, DNS or live sites unless the owner asks.
- **Never change a repo's visibility** to make something work. Stop and tell the owner instead.
- **Push only when the owner says go.** They may give a standing go, such as "push at each milestone".

## Gates: stop and wait for a "go"

1. **Before any generation:** show the sheet plan (one sheet per product, what goes in each of the 4 cells, which reference photo is used, which key colour) with the image count and cost estimate, including retries. Default caps: $10 total, 3 attempts per sheet, 12 calls total.
2. **After the logo cleanup and sheet 1:** show both, and wait for approval before sheets 2 to N. Sheet 1 then becomes the style reference for the rest.
3. **Before pushing to GitHub or merging,** unless a standing go covers it.
4. **Any decision that belongs to the owner,** such as final colours, names, or a proposed workaround. Ask; don't pick.

## Phase 1: plan the sheets

Each product gets one 2048×2048 transparent sheet laid out as an invisible 2×2 grid:

| Cell | Contents |
|---|---|
| top-left | the hero product |
| top-right | accent piece A |
| bottom-left | accent piece B |
| bottom-right | accent piece C |

Write `sheets.config.json` in the project from `assets/sheets.config.example.json`, with the product look, the pose, a variant line per sheet, three accent pieces per sheet and the caps.

Pick the key colour now:
- **blue `#0000FF`** by default
- **green `#00FF00`** if the product or any piece is blue

Think about the product's shape too. Tall, thin products need a different `pose` or height; see `references/lessons.md` → Layout.

## Phase 2: generate, key and clean (scripts in `scripts/`)

```bash
node scripts/generate-sheet.mjs 1 --ref brand/product-ref.png
```
Each run makes one capped Gemini call and writes a raw sheet to `work/sheet-1-raw-aN.png`. The tally is in `work/calls.json`.

```bash
node scripts/key-sheet.mjs work/sheet-1-raw-a1.png assets/sheet-1.webp
```
This removes the key colour and despills the edges. Add `--key green` for a green key. Look at the keyed result on 2 or 3 backdrop colours and reject any visible fringe.

Logo:
```bash
node scripts/logo-cleanup.mjs brand/logo.png assets/logo.png
```
```bash
node scripts/logo-white-cleanup.mjs brand/logo-white.png assets/logo-white.png R,G,B
```
```bash
node scripts/logo-allwhite.mjs
```
`R,G,B` is the logo's accent colour. `logo-allwhite` makes the all-white nav logo from `assets/logo-white.png`.

Check every sheet yourself: 4 separate items in the right cells, the right pieces, and the product matching the reference. Regenerate only within the caps.

## Phase 3: measure

```bash
node scripts/measure-boxes.mjs
```
Writes `assets/boxes.json` and a box preview per sheet at `qa/sheet-N-boxes.png`. Check the previews.

```bash
node scripts/measure-labels.mjs
```
Optional: finds a plain label area on each product, only needed for `LABEL_ART`.

CSS crop formula: to show box `[bx,by,bw,bh]` at width W, use `s = W/bw`, `background-size: 2048s 2048s`, `background-position: -bx·s -by·s`. Never slice the sheets into separate files.

## Phase 4: build

Start from `assets/slider-template.html`, a brand-neutral working build with grey placeholders. Copy it to `index.html` and copy `assets/fonts/` to `fonts/`. Then fill it in:
- **`BOXES`:** paste `assets/boxes.json`.
- **`PRODUCTS`:** names, words, colours, sheet paths, `product` placement (`cx`, `y`, `h`) and `pieces`. `LAYOUT_A` and `LAYOUT_B` are balanced starting layouts.
- **`:root` tokens:** `--brand-primary`, `--brand-accent` and the fonts.
- **Text:** `LOGO`, `WORDMARK`, `<title>`, the stage aria-label, and the nav and button text (Cart, Register, SHOP NOW).

Search the finished page for `[` to catch any placeholder you missed.

The template already has the measured wipe, the parallax, the opening sequence, the controls, the mobile layout, reduced motion, `fitTabs` and the long-word rule. For the reasoning behind any number, or to rebuild from scratch, read `references/build-spec.md`. These overrides were learned in practice and win over that spec:

- **Generation** uses the direct `@google/genai` call with a key colour, not the demolab `--background transparent` helper. Gemini returns no alpha.
- **Giant-word metrics** for Oswald 700: cap 0.8125, baseline 0.952 (the spec's 0.698/0.85 are Poppins). Re-measure with canvas `measureText` if the display font changes.
- **Product height** defaults to 480 design px, not the spec's 595. The word must read on both sides of the product, so size it against the word. Move the under-product floor shadow (the second `FLOOR` entry) to the new base.
- **Giant words** need at least 2 characters (`01`, not `1`). Single characters hide behind the product.
- **Pieces** use `PIECE_SCALE` (1.2). The blurred top-right corner piece sits at y about 110 so it clears the nav.
- **Nav logo:** the all-white variant at `calc(64 * var(--n))`. On mobile: logo 42.5 px, header 44 px, tabs `position: fixed; top: 66px`.
- **QA sizes:** also test 844×390 short landscape.

## Phase 5: QA

```bash
PW=$(npm root -g)/playwright node scripts/qa.mjs
```
This screenshots every slide plus a mid-wipe frame at 1440×900, 390×844, 360×640 and 844×390, and writes `qa/report.json`. These must be clean: `scrollX`, `offscreen`, `tabsOff`, `errors`, `externalRequests` and `collisions`. The collision check compares every piece (with ±7 px bob) against the logo, tabs, account links, SHOP NOW, the arrows and the giant word's ink box. Nudge any flagged piece a few design px and rerun.

Then look at the screenshots yourself, since the numbers can't judge taste. Also check by hand:
- autoplay cycles and pauses 6 s after input
- the wipe takes about 970 ms
- swipe, keys and tabs work
- reduced motion works
- white text passes contrast on every backdrop

Send the owner the screenshots they ask for at deviceScaleFactor 2: usually every slide at 1440×900, plus one phone size.

## Phase 6: README, commit, ship

The README covers:
- what was built
- calls and estimated cost, from `work/api-log.jsonl`
- the boxes table, and any piece nudges with the reason for each
- the contrast table
- QA results
- **Swap before launch**: every STAND-IN or placeholder
- **Decisions for [owner]**
- the scripts table

Commit at milestones: assets, build, QA fixes, README. Push and merge (`--no-ff` into main) only with a go.

**GitHub Pages** is the owner's step:
- If the repo is private, Pages needs a paid plan, and a cloud session can't reach the Pages API.
- Tell them: Settings → Pages → branch main, folder root.
- Add `.nojekyll`.
- Never flip the repo to public on your own.

## When something goes wrong

Read `references/lessons.md`. It lists each problem from earlier builds with its fix: fringes, dark specks, products split across the centre line, logo counters, reflective products, tall thin products, font preload CORS errors, selector specificity, failsafe timing, Playwright imports and Pages. Check it before improvising.

## Files in this skill
- `references/fill-in-template.md`: the owner's brief
- `references/build-spec.md`: the full measured spec (layout, wipe table, opening, controls, mobile, acceptance)
- `references/lessons.md`: problems and fixes
- `scripts/`: generate-sheet, key-sheet, measure-boxes, measure-labels, logo-cleanup, logo-white-cleanup, logo-allwhite, qa
- `assets/slider-template.html`: the brand-neutral starter page
- `assets/fonts/`: Oswald, Poppins and Alfa Slab One (OFL), latin WOFF2
- `assets/sheets.config.example.json`

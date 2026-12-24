# Lessons learned

Each lesson is a problem that cost real time on an earlier build. Read the section for the phase you're in.

## Image generation
- **Gemini image output has no alpha.** `gemini-nano-banana-3` returns an opaque 2048² JPEG, even when you ask for transparency. Ask for a flat key colour instead and key it out with `key-sheet.mjs`.
  - Blue `#0000FF` is the default.
  - If the product or a piece is blue, switch to green: set `keyHex` to `#00FF00` in the config and run `key-sheet.mjs ... --key green`.
  - Polished metal, chrome and glass reflect the key colour. The despill step pulls that cast back to neutral grey, which suits metal. Still, check those rims closely on several backdrops.
- **Make one call per run and count it before you send it.** Helper libraries that retry by themselves can burn through the budget without you seeing it. `generate-sheet.mjs` writes the tally first, so even a crash counts toward the cap.
- **Reference photos:**
  - If the reference shows several products, say which one to copy (`refNote`) and tell the model to ignore the rest and the backdrop.
  - Give the pose explicitly (`pose`).
  - When there's a reference, the prompt allows exactly one piece of text: what's printed on the real product. Without a reference, it bans all text, so the model can't invent branding.
- **Show sheet 1 and wait for approval before sheets 2 to N.** Sheet 1 then becomes the visual reference for the rest. The first build stayed at 8 calls, about $1.75.
- **Log usage** to `work/api-log.jsonl` so the README can report real token counts and cost.

## Keying (key-sheet.mjs)
- Key excess on its own (`b − max(r,g)` for blue) leaves dark specks in tight shadowed gaps, such as inside leafy or lattice-like pieces. The ratio test `(b − max)/b` catches those.
- Rims pick up a cast from the key, so the script despills in two steps: within 4 px of the edge, then harder within 2 px.
- It chokes the outermost pixels (×0.35, then ×0.8 one pixel in) so no fringe shows on dark backdrops, and it drops specks under 400 px.
- Always look at the keyed sheet on several backdrop colours. A fringe that disappears on grey can glow on a dark or saturated backdrop.

## Measuring (measure-boxes.mjs)
- **Measure the whole sheet, not each quadrant.** A tall product once crossed the centre line, and per-quadrant measuring would have cut it in two. The script finds connected regions across the whole sheet and assigns each one to the quadrant that holds its centre. Regenerating would have cost money; this fix cost nothing.
- **Check the box previews** (`qa/sheet-N-boxes.png`) before you paste `assets/boxes.json` into `BOXES`.

## Logo
- **Flood-filling from the edges isn't enough.** Letter counters (the holes in A, O, e) are enclosed and stay white. Key all near-white pixels everywhere, then un-mix the rim from white. Never recolour the mark itself.
- **White-on-dark logos** usually arrive with off-colour anti-aliasing fringe. `logo-white-cleanup.mjs`:
  - snaps each fringe pixel to the colour of the nearest solid core pixel (white or the accent colour, which you pass as `r,g,b`)
  - treats small white clusters as fringe, not letters
  - bleeds colour outward and softens the alpha with a 0.6 px blur
- **The nav logo works best all white** (`logo-allwhite.mjs`, same alpha, white RGB). A coloured accent in the logo can drop to about 1.5–2.7:1 contrast on a backdrop of a similar colour.
- **On phones, a bigger logo pushes into the tabs.** When the logo grows, move the tabs down (66 px) and shrink the header (44 px).

## Layout and type
- **Measure the font metrics.** Oswald 700 measured cap 0.8125 and baseline 0.952; the spec's older 0.698/0.85 were Poppins. Use a canvas, and re-measure if the display font changes.
- **Size the product against the giant word, not the spec.** The spec's 595 px height assumed a narrow product. A wider one came out 365 px wide at that height and covered the word, so 480 px was used. Rule: the word has to show clearly on both sides of the product.
- **Tall, thin products** (tools, clubs, rackets, bats, umbrellas) are the opposite case. The word reads easily, but full length at 480 px leaves the product thin. Either make it taller (`product.h` up to about 620, keeping `y` + `h` above the SHOP NOW row), angle it in the sheet (`pose`), or feature the most interesting part, such as a head or face.
- **The giant word needs at least 2 characters.** Single digits hid almost entirely behind the product, so placeholders use 01–04. Very long words fill the frame and run into the pieces. The long-word rule shrinks them and tightens tracking, so re-run the collision check after any rename.
- **When scaling pieces up** (`PIECE_SCALE`, 1.2 by default, about their centres), re-run the collision check and nudge whatever it flags. The bob adds ±7 design px. Keep the blurred top-right corner piece around y 110 to clear the nav.
- **When the product changes height, move its floor shadow** (the second `FLOOR` entry) to the product's base.

## Code gotchas
- **No `<link rel=preload>` for fonts.** On `file://` they throw CORS errors. `@font-face` with `font-display: swap` is enough.
- **Selector specificity:** `.shop` lost to a `.ui button` rule and rendered in the display font. Use `.ui .shop`.
- **The opening-sequence failsafe** (3 s) must not wait on `document.fonts.ready`, or a slow font leaves the page blank.
- **Playwright from an ES module:** use `createRequire(import.meta.url)(process.env.PW)` with `PW=$(npm root -g)/playwright` so it finds the globally installed copy.
- **sharp can't composite after a resize in one chain.** Composite to a buffer, then resize.

## Git, GitHub and Pages
- Before every commit, run `git status` and `git check-ignore .env`.
- `.gitignore` covers `.env`, `.env.*`, `node_modules/`, `work/`, `*-raw.png` and `*.log`. Raw sheets, prompts and the call tally stay in `work/`.
- In a cloud session the repo usually exists already. Skip `gh repo create`. Develop on the session branch, merge `--no-ff` into main, and push.
- **GitHub Pages on a private repo needs a paid plan.** The cloud session proxy also blocks the Pages API. Never change the repo's visibility yourself. Tell the owner to turn on Pages under Settings → Pages (branch main, folder root). Add a `.nojekyll` file.
- Keep third-party site names and URLs out of committed briefs if the owner asks. Wording that describes a reference site is fine.

# Lessons from the Melee Sauces build

Each lesson is a problem that cost real time once. Read the section for the phase you're in.

## Image generation
- **Gemini image output has no alpha.** `gemini-nano-banana-3` returns an opaque 2048² JPEG, even when you ask for transparency. Ask for a flat pure blue `#0000FF` background instead and key it out with `key-sheet.mjs`. Blue works because it shows up in almost no food. If a product or ingredient really is blue, change `keyHex` in the config and adjust the key maths to match.
- **Make one call per run and count it before you send it.** Helper libraries that retry by themselves can burn through the budget without you seeing it. `generate-sheet.mjs` writes the tally first, so even a crash counts toward the cap.
- **Reference photos:**
  - If the reference shows two products, say which one to copy ("the larger bottle on the left") and tell the model to ignore the rest.
  - Ask for "straight on, front facing".
  - When there's a reference, the prompt allows exactly one piece of text: the copied label. Without a reference, it bans all text, so the model can't invent label copy.
- **Show sheet 1 and wait for approval before sheets 2 to N.** Sheet 1 then becomes the visual reference for the rest. This kept Melee at 8 calls, about $1.75.
- **Log usage** to `work/api-log.jsonl` so the README can report real token counts and cost.

## Keying (key-sheet.mjs)
- Blue excess (`b − max(r,g)`) on its own leaves dark navy specks in tight shadowed gaps, like inside cilantro. The ratio test `(b − max)/b` catches those.
- Rims pick up a purple or teal cast from the key, so the script despills in two steps. It clamps blue to `max(g,(r+g)/2)` within 4 px of the edge, and to `max(r, 0.8g)` within 2 px.
- It chokes the outermost pixels (×0.35, then ×0.8 one pixel in) so no fringe shows on dark backdrops, and it drops specks under 400 px.
- Always look at the keyed sheet on several backdrop colours. A fringe that disappears on grey can glow on oxblood.

## Measuring (measure-boxes.mjs)
- **Measure the whole sheet, not each quadrant.** A tall bottle crossed the centre line on one sheet, and per-quadrant measuring would have cut it in two. The script finds connected regions across the whole sheet and assigns each one to the quadrant that holds its centre. Regenerating would have cost money; this fix cost nothing.
- **Check the box previews** (`qa/sheet-N-boxes.png`) before you put the numbers into the config.

## Logo
- **Flood-filling from the edges isn't enough.** Letter counters (the holes in A, O, e) are enclosed and stay white. Key all near-white pixels everywhere, then un-mix the rim from white. Never recolour the mark itself.
- **White-on-dark logos** usually arrive with pink or dark anti-aliasing fringe. `logo-white-cleanup.mjs`:
  - snaps each fringe pixel to the colour of the nearest solid core pixel (white or the accent colour)
  - treats small white clusters as fringe, not letters
  - bleeds colour outward and softens the alpha with a 0.6 px blur
- **The nav logo works best all white** (`logo-allwhite.mjs`, same alpha, white RGB). A two-colour logo whose accent red sits on a red backdrop scores about 1.5–2.7:1 contrast.
- **On phones, a bigger logo pushes into the tabs.** When the logo grows, move the tabs down (66 px) and shrink the header (44 px).

## Layout and type
- **Measure the font metrics.** The spec's numbers (cap height 0.698, baseline 0.85) are Poppins. Oswald 700 measured 0.8125 and 0.952. Use a canvas, and re-measure if the display font changes.
- **Size the bottle against the giant word, not the spec.** The spec's 595 px bottle was written for a narrow bottle. The real Melee flask came out 365 px wide at that height and covered the word. At 500 px the O of OG still barely showed, so 480 px was used. Rule: the word has to show clearly on both sides of the bottle.
- **The giant word needs at least 2 characters.** Single digits (2, 3, 4) hid almost entirely behind the bottle, so the placeholders became 02/03/04. Very long words fill the frame and run into the pieces. The long-word rule shrinks them and tightens tracking, so re-run the collision check after any rename.
- **When scaling pieces up** (Melee used ×1.2 about their centre), re-run the collision check and nudge whatever it flags. The bob adds ±7 design px. The blurred top-right corner piece had to move down from y 30–40 to 110–115 to clear Cart/Register.
- **When the bottle shrinks, move its floor shadow up** to its new base.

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
- Strip third-party site names and URLs from committed briefs if the owner asks. Wording that describes the reference site is fine.

# Melee Sauces sauce slider hero: build prompt (Claude Code)

## Before you paste this (one time setup)
1. Make a new empty folder, for example ~/Projects/melee-sauces, and open Claude Code inside it.
2. Make a folder named brand inside it. Put the attached logo.png there, plus, once you have them, and photos of the real bottles and labels named bottle-1.jpg, bottle-2.jpg, bottle-3.jpg and bottle-4.jpg (one per sauce, in slide order).
3. In the project folder, create a file named .env with one line: GEMINI_API_KEY= followed by your key. Do not paste the key into the Claude Code chat.
4. The demolab plugin from Google (https://github.com/google-gemini/demolab) may already be installed from the Sandhills test. If it is not, run these two commands in Claude Code:
   /plugin marketplace add google-gemini/demolab
   /plugin install demolab@demolab
   Then restart Claude Code.
5. Make sure the GitHub CLI is installed and you are logged in: run `gh --version` and `gh auth status` in a terminal. If you are not logged in, run `gh auth login` yourself. Never paste a token into chat.
6. The FILL THIS IN FIRST block is already filled with Melee OG Sauce and stand-ins, so you can paste everything from that block down right now.


## FILL THIS IN FIRST

Replace every bracketed placeholder below before pasting. Anything still in brackets stays on the page as a clearly marked placeholder. Nothing gets invented.

1. Sauce 1: name MELEE OG SAUCE (giant word: OG), backdrop color #8F1522 (Oxblood), ingredients on the sheet STAND-IN red chili peppers, STAND-IN garlic cloves, STAND-IN red lotus petals
2. Sauce 2: name SAUCE TWO (placeholder), backdrop color #B3202E (deep chili, stand-in), ingredients STAND-IN red chili peppers, STAND-IN lime halves, STAND-IN cilantro sprigs
3. Sauce 3: name SAUCE THREE (placeholder), backdrop color #3E5A2E (dark green, stand-in), ingredients STAND-IN green jalapenos, STAND-IN garlic cloves, STAND-IN lime halves
4. Sauce 4: name SAUCE FOUR (placeholder), backdrop color #5A2340 (plum, stand-in), ingredients STAND-IN habanero peppers, STAND-IN mango slices, STAND-IN red onion rings
5. Logo: ./brand/logo.png (the groovy MELEE wordmark with the upright dripping lotus and SMALL BATCH SAUCES). If it has a solid background, remove only the background to transparency with sharp before using it. Never redraw or recolor the mark itself.
6. Tagline for the page title: Small Batch Sauces
7. Bottle look, only if there are no bottle photos: a flat glass flask bottle with a short neck and a black cap, plain cream label with no text (stand-in matching the chosen Melee flask direction until real product photos exist)
8. GitHub repo name: melee-sauces

Framework first, swap later. Everything marked STAND-IN or placeholder is temporary. Build it so that swapping is trivial:
1. Put every sauce in ONE config array at the top of the script: name, giant word, backdrop hex, sheet file, and the measured crop boxes. Changing a sauce's name or color must mean editing that array only.
2. Put brand colors and fonts in CSS custom properties in :root (for example --oxblood #8F1522, --chili #EB1C3A, --ink #1A1414, --font-display, --font-ui). No hardcoded colors or font names anywhere else.
3. List every STAND-IN item in the README under "Swap before launch".
4. Brand reference: Oxblood #8F1522, Chili Red #EB1C3A, White #FFFFFF, Ink Black #1A1414. Brand fonts are Poppins (UI and small caps lines) and Berry Juice (Kittl display font, not on Google Fonts). Keep Oswald for the giant word for now since the metrics rules below depend on it, and wire it through --font-display so it can be swapped later.

Number of sauces: 4 by default. For 3 sauces, drop Sauce 4 and its slide, tab and sheet, and the cycle wraps after Sauce 3. For 5 sauces, add a Sauce 5 block in the same format, give it its own sheet, reuse the Sauce 1 piece layout and bottle placement for its slide, and check in the QA screenshots that 5 tabs still fit in the header on desktop and on the second row on mobile (tighten the tab gap only if they collide).

Backdrop color suggestion (do not treat as final): each sauce's backdrop should be a flat, slightly muted color drawn from that sauce's own color, and the white text on it must stay legible. Ozzie or his friend picks the final hex values.


# Melee Sauces: sauce slider hero

Build a single-screen landing hero for the sauce brand Melee Sauces. It is a full-viewport product slider with four sauces: [SAUCE 1 NAME], [SAUCE 2 NAME], [SAUCE 3 NAME] and [SAUCE 4 NAME]. Each sauce floods the whole screen with one flat color. A huge white sauce word sits behind one centred sauce bottle, and ingredient pieces float around the bottle at different depths, with two large blurred pieces in the bottom-left and top-right corners. A tiny white nav sits on top, a tracked "SHOP NOW" label at the bottom centre and thin arrows in the bottom corners. Changing sauce plays a measured panel wipe: the current slide is covered from its right edge towards the left while its content drifts left, and the next sauce's word, bottle and ingredients slide in from the right with parallax. Everything must match the measurements below exactly. Use one HTML file with inline CSS and vanilla JavaScript, no frameworks and no build step.

Brand facts: nothing is known yet about Melee Sauces beyond its name. Never invent sauce names, ingredients, heat levels, history, taglines, prices or label text. Where a fact is missing, keep the bracketed placeholder visible and list it in the README.

## 0. Project rules, budget and GitHub

1. Local only. Do not deploy, do not use Netlify, do not touch any live site or DNS.
2. Git from the start. Run `git init` first. Create a .gitignore that covers at least .env, .env.*, node_modules/, work/ and any raw generation scratch files (raw PNG outputs, temporary cutouts, API logs). Never print, log or commit the key.
3. Before every commit, run `git status` and `git check-ignore .env`, and confirm .env is ignored and not staged. If it ever shows as staged, unstage it before committing.
4. Commit at sensible milestones: (a) after the assets are generated and measured, (b) after the page is built, (c) after QA fixes, (d) the README at the end.
5. GitHub at the end, only after the QA screenshots are done and only once Ozzie gives his go: run `gh auth status` first. If Ozzie is not logged in, stop and ask him to run `gh auth login` himself. Never ask for or paste a token. Then create a PRIVATE repo named [REPO NAME] (melee-sauces unless Ozzie says otherwise) and push: `gh repo create melee-sauces --private --source=. --push` (swap in [REPO NAME] if different). Check `git status` again before the push to confirm .env is not tracked.
6. API key. The Gemini key is in ./.env as GEMINI_API_KEY. Run generation with `node --env-file=.env`.
7. Budget cap: $10 total for image generation. Before generating anything, show Ozzie the sheet plan (one sheet per sauce, what goes in each of the 4 cells, whether a bottle reference photo exists) and your estimated image count and cost including retries, then stop and wait for his go.
8. Retries: at most 2 retries per image (3 attempts total). Do not loop. The demolab helper retries failed requests on its own up to 4 times, so count every call towards the limit and, if needed, make the generation call yourself with the same @google/genai setup the helper uses so retries stay capped.

## 1. Assets

### 1.1 Phase 1: generate the cutout sheets

All product imagery comes from four transparent "cutout sheets", one per sauce, generated for this project. Do not use any third-party, stock or hotlinked image. Each sheet is 2048 x 2048 px with transparency, laid out as an invisible 2 x 2 grid: the top-left cell holds the sauce bottle, and the other three cells hold three different ingredient pieces (Item 1 top-right, Item 2 bottom-left, Item 3 bottom-right). Each item sits fully inside its own quadrant with clear empty space around it and nothing crossing the centre lines.

1. Use the image generation helpers from the demolab nano-banana-parallax skill (https://github.com/google-gemini/demolab). Find the installed skill folder (under ~/.claude/plugins) and read its SKILL.md and scripts/layer_pipeline.mjs to see how the helpers work. The `generate` subcommand calls gemini-nano-banana-3 through @google/genai and supports `--background transparent`, `--ref <image>` (repeatable), `--ratio` and `--size`.
2. Request a square sheet: `--ratio 1:1 --background transparent --size 2K`. If 2K is not accepted, use the closest supported size. Then use sharp to make the saved sheet exactly 2048 x 2048 with the alpha channel kept.
3. If ./brand/bottle-N.jpg exists for that sauce, pass it with `--ref` so the bottle, cap and label match the real product. If there is no photo, use [BOTTLE DESCRIPTION TBD] if it was filled in; otherwise generate a plain unbranded glass sauce bottle with no invented label text, and note it in the README as a stand-in.
4. Example command (run from the project folder, adjust the skill path):

   node --env-file=.env <skill_dir>/scripts/layer_pipeline.mjs generate --background transparent --ratio 1:1 --size 2K --ref brand/bottle-1.jpg --prompt "<sheet prompt>" --out work/sheet-1-raw.png

5. Sheet prompt content: a product photography style cutout sheet, 2 x 2 grid, top-left the [SAUCE N NAME] sauce bottle upright and front facing, the other three cells showing [SAUCE N INGREDIENT A], [SAUCE N INGREDIENT B] and [SAUCE N INGREDIENT C] as separate floating pieces, even studio lighting, sharp focus, each item isolated on a transparent background, no shadows on the background, no text other than the real label, no props, no borders.
6. Transparency check: run the skill's `inspect-alpha` on each sheet. If the model did not produce true transparency (background opaque, painted checkerboard, or a white halo), remove the flat background yourself with sharp by keying out the background color from the edges, then clean the edges. Reject any sheet with a visible fringe.
7. Check each sheet visually: 4 separate items, correct quadrants, the right ingredients, the bottle matching the reference. Regenerate only within the retry limit.
8. Save the final sheets as WebP with alpha in ./assets: assets/sheet-1.webp, assets/sheet-2.webp, assets/sheet-3.webp, assets/sheet-4.webp. Load them from these local paths. Keep raw outputs in work/, which is gitignored.

### 1.2 Measure the crop boxes

Never slice the sheets into separate files. Every bottle and ingredient piece is a CSS background crop of its sheet.

Measure each item's real bounding box yourself. Do not reuse numbers from the reference site. For each sheet, split it into its four quadrants with sharp, and for each quadrant find the alpha bounds (the tight box of pixels with alpha above a small threshold, ignoring stray specks). Convert quadrant coordinates back to sheet pixels and write them as [x, y, width, height]. Save a preview image per sheet in ./qa with the measured boxes drawn on, and check it.

These are the measured item boxes inside each sheet, as [x, y, width, height] in sheet pixels (fill in after measuring):

| Sheet | Item 0: bottle | Item 1 (top-right) | Item 2 (bottom-left) | Item 3 (bottom-right) |
|---|---|---|---|---|
| Sauce 1 | [MEASURED] | [SAUCE 1 INGREDIENT A]: [MEASURED] | [SAUCE 1 INGREDIENT B]: [MEASURED] | [SAUCE 1 INGREDIENT C]: [MEASURED] |
| Sauce 2 | [MEASURED] | [SAUCE 2 INGREDIENT A]: [MEASURED] | [SAUCE 2 INGREDIENT B]: [MEASURED] | [SAUCE 2 INGREDIENT C]: [MEASURED] |
| Sauce 3 | [MEASURED] | [SAUCE 3 INGREDIENT A]: [MEASURED] | [SAUCE 3 INGREDIENT B]: [MEASURED] | [SAUCE 3 INGREDIENT C]: [MEASURED] |
| Sauce 4 | [MEASURED] | [SAUCE 4 INGREDIENT A]: [MEASURED] | [SAUCE 4 INGREDIENT B]: [MEASURED] | [SAUCE 4 INGREDIENT C]: [MEASURED] |

How to crop: to show item [bx, by, bw, bh] at a target width W (design px), use the scale s = W / bw. The element is W wide and bh x s tall. Its background-size is (2048 x s) by (2048 x s), and its background-position is (-bx x s, -by x s), with background-repeat no-repeat.

## 2. Fonts

Use Google Fonts, self-hosted as latin WOFF2 files in ./fonts with font-display swap.

| Family | Weight | Used for |
|---|---|---|
| Oswald | 500 | nav tabs, Cart, Register |
| Oswald | 600 | SHOP NOW |
| Oswald | 700 | the giant sauce word |
| Alfa Slab One | 400 | the "Melee Sauces" wordmark (fallback if no logo file) |

Why these: Oswald is a bold condensed gothic that reads like a sauce label and keeps long sauce names big, and Alfa Slab One is a heavy slab serif that gives the wordmark a bold, printed label feel.

The body font stack is Oswald, then system-ui, then sans-serif. All text is pure white #FFFFFF and antialiased.

Font metrics: the word placement rules in 5.1 were measured on Poppins. Measure the same two values for Oswald 700 yourself in the browser: the cap height ratio (cap height divided by font size) and the baseline offset at line-height 1 (the distance from the top of the line box to the baseline, divided by font size). Use your measured values wherever 5.1 uses 0.698 and 0.85, so every word stays centred on the same cap line at y 403.5.

## 3. Head and colour tokens

The page title is "Melee Sauces | [TAGLINE TBD]". If [TAGLINE TBD] is still a placeholder, use just "Melee Sauces". Use a standard viewport meta (width=device-width, initial-scale=1). html and body are 100% tall with overflow hidden (the page never scrolls), and body background is [SAUCE 1 COLOR HEX]. body has touch-action pan-y so horizontal swipes reach the script.

| Sauce | Backdrop colour | Word |
|---|---|---|
| Sauce 1 | [SAUCE 1 COLOR HEX] | [SAUCE 1 NAME] |
| Sauce 2 | [SAUCE 2 COLOR HEX] | [SAUCE 2 NAME] |
| Sauce 3 | [SAUCE 3 COLOR HEX] | [SAUCE 3 NAME] |
| Sauce 4 | [SAUCE 4 COLOR HEX] | [SAUCE 4 NAME] |

Backdrop colors should be flat and slightly muted, drawn from each sauce's own color, and white text on them must stay legible. Report the contrast ratio of white against each backdrop in the README and flag any that fail. Do not pick final hexes yourself; if one is still a placeholder, use a neutral mid grey #9A9A9A as a stand-in and list it.

Every small UI text element carries the text-shadow 0 1px 6px rgba(90,70,40,0.18), so the white stays legible on lighter backdrops.

## 4. Scaling system

Everything inside a slide is drawn on one 1440 x 900 design frame. One unit, --u, is set on the root element by script: u = min(viewportWidth / 1440, viewportHeight / 900). The frame is 1440u wide and 900u tall and centred in the viewport (left = 50% - 720u, top = 50% - 450u + fy, where fy is 0 on desktop). The backdrop colour fills the whole viewport outside the frame, so fitting rather than covering never shows an edge.

The nav and bottom controls do not use --u. They use their own unit, --n = clamp(0.5px, min(100vw / 1440, 100vh / 900), 1.3px), and are pinned to the viewport edges.

## 5. DOM and desktop measurements

A fixed full-viewport stage (overflow hidden, user-select none) holds four stacked slide sections, one per sauce. Each section is absolutely positioned at inset 0 with overflow hidden and its sauce backdrop colour. Each slide holds one frame, and the frame holds five full-size layers in this stacking order (bottom to top): word, shadow, bottle, ingredient, corner. Each layer moves as a unit during transitions.

### 5.1 The sauce word (word layer)

The word is centred horizontally across the 1440-wide frame, set in Oswald 700 with line-height 1, white-space nowrap and pure white. Its size is computed by script:

1. Default size is 445 design px with letter-spacing 0.005em. At that size the cap height is (cap ratio) x 445.
2. If the word's ink width at 445 px would exceed 1330 design px, letter-spacing changes to -0.035em and the size becomes the largest that makes the ink width 1400 design px (capped at 445). Ink width is measured with a canvas measureText of the word in 700-weight Oswald at 100 px, using actualBoundingBoxLeft + actualBoundingBoxRight.
3. Vertical placement keeps every word centred on the same cap line: baseline = 403.5 + (cap ratio) x F / 2, and the element's top = baseline - (baseline offset) x F. Use the Oswald values measured in section 2.
4. If a sauce name is more than one word, keep it on one line with nowrap and let this long-word rule shrink it.

### 5.2 Floor shadows (shadow layer)

There are four soft ellipses, the same on every slide. Each is a radial-gradient (closest-side) from rgba(60,40,80,0.22) to transparent, with border-radius 50% and a blur of 4u. The values are centre x, centre y, width, height in design px:

| Shadow | cx | cy | w | h |
|---|---|---|---|---|
| under left ingredient | 345 | 650 | 170 | 24 |
| under bottle | 720 | 708 | 320 | 30 |
| under right ingredient | 1318 | 638 | 160 | 22 |
| under bottom-right ingredient | 1045 | 760 | 150 | 22 |

### 5.3 Bottle (bottle layer)

Each bottle is item 0 of its sheet, placed at left x, top y and width w in design px, with height following the sheet ratio. The bottle never bobs.

Starting positions, carried over from the reference layout:

| Sauce | x | y | w |
|---|---|---|---|
| Sauce 1 | 518 | 138 | 372 |
| Sauce 2 | 504 | 135 | 403 |
| Sauce 3 | 512 | 135 | 383 |
| Sauce 4 | 512 | 135 | 386 |

Bottle height rule: the reference bottles rendered about 595 design px tall. Because each generated bottle has its own proportions, set each bottle's width so its rendered height is about 595 design px (w = 595 x bw / bh from its measured box), then centre it horizontally on the centre x of its starting position (Sauce 1 at 704, Sauces 2, 3 and 4 at about 705) and keep the same top y. Tune positions only if the QA screenshots show overlaps.

### 5.4 Ingredient pieces (ingredient and corner layers)

Each slide has seven pieces: five sharp mid-size ones in the ingredient layer and two large blurred ones in the corner layer (filter blur 9u). The columns are the sheet item, left x, top y, width in design px, base rotation in degrees, and whether the outer element is mirrored with scaleX(-1). These are the starting positions from the reference layout. Item numbers map to the quadrants: Item 1 top-right, Item 2 bottom-left, Item 3 bottom-right.

Sauce 1 (starting layout A):

| Piece | Item | x | y | w | Rotation | Mirror | Layer |
|---|---|---|---|---|---|---|---|
| Ingredient B, top-left | 2 | 383 | 178 | 104 | 0 | no | ingredient |
| Ingredient C, upper right of the bottle | 3 | 960 | 232 | 118 | 0 | no | ingredient |
| Ingredient A, mid-left | 1 | 295 | 478 | 129 | -8 | no | ingredient |
| Ingredient A, far right | 1 | 1247 | 455 | 123 | 15 | no | ingredient |
| Ingredient B, lower right | 2 | 968 | 590 | 110 | 30 | no | ingredient |
| Ingredient A, blurred, bottom-left corner | 1 | -15 | 590 | 255 | 0 | no | corner |
| Ingredient C, blurred, top-right corner | 3 | 1282 | 40 | 200 | 0 | no | corner |

Sauce 2 (starting layout B):

| Piece | Item | x | y | w | Rotation | Mirror | Layer |
|---|---|---|---|---|---|---|---|
| Ingredient B, top-left | 2 | 376 | 170 | 144 | -150 | yes | ingredient |
| Ingredient C, upper right | 3 | 960 | 228 | 152 | 0 | no | ingredient |
| Ingredient A, mid-left | 1 | 303 | 460 | 168 | 0 | no | ingredient |
| Ingredient B, far right | 2 | 1187 | 462 | 148 | -25 | no | ingredient |
| Ingredient B, lower right | 2 | 946 | 606 | 150 | 10 | yes | ingredient |
| Ingredient A, blurred, bottom-left corner | 1 | -10 | 575 | 260 | 0 | no | corner |
| Ingredient C, blurred, top-right corner | 3 | 1285 | 30 | 200 | 0 | no | corner |

Sauce 3 (starting layout C):

| Piece | Item | x | y | w | Rotation | Mirror | Layer |
|---|---|---|---|---|---|---|---|
| Ingredient A, top-left | 1 | 387 | 147 | 123 | 0 | no | ingredient |
| Ingredient B, upper right | 2 | 970 | 223 | 136 | -10 | yes | ingredient |
| Ingredient C, mid-left | 3 | 298 | 483 | 132 | 15 | no | ingredient |
| Ingredient B, far right | 2 | 1245 | 462 | 150 | 20 | no | ingredient |
| Ingredient C, lower right | 3 | 950 | 582 | 130 | -12 | no | ingredient |
| Ingredient C, blurred, bottom-left corner | 3 | 0 | 585 | 235 | 0 | no | corner |
| Ingredient A, blurred, top-right corner | 1 | 1280 | 30 | 190 | 0 | no | corner |

Sauce 4 (starting layout D):

| Piece | Item | x | y | w | Rotation | Mirror | Layer |
|---|---|---|---|---|---|---|---|
| Ingredient A, top-left | 1 | 372 | 142 | 128 | 0 | no | ingredient |
| Ingredient B, upper right | 2 | 955 | 225 | 117 | 20 | no | ingredient |
| Ingredient C, mid-left | 3 | 290 | 455 | 140 | -10 | no | ingredient |
| Ingredient C, far right | 3 | 1250 | 432 | 135 | 15 | no | ingredient |
| Ingredient B, lower right | 2 | 962 | 558 | 146 | -15 | no | ingredient |
| Ingredient A, blurred, bottom-left corner | 1 | -10 | 555 | 245 | 0 | no | corner |
| Ingredient A, blurred, top-right corner | 1 | 1285 | 35 | 200 | 20 | no | corner |

Each piece is an outer element (position, size, optional mirror) that holds an inner element, which carries the background crop and the idle bob animation. The base rotation is applied inside the bob, so the mirror and the rotation never fight. If a generated ingredient has a very different shape from the reference fruit, keep the width and position and only adjust if the QA screenshots show overlaps or pieces clipped oddly.

### 5.5 Nav (fixed UI, --n units)

The UI layer is fixed at inset 0 with z-index 10 and pointer-events none. Only links and buttons take pointer events, and they have no background, no border, white text and an inherited font.

1. Header row: from 50n to the left and right edges, 26n from the top, 50n tall, flex with items centred vertically.
2. Logo: by default the text wordmark "Melee Sauces" in Alfa Slab One 400 at 51n, letter-spacing -0.02em, line-height 1, linking to #. If ./brand/logo.png exists (or the file named in [LOGO FILE]), use that image instead at 51n tall with automatic width, with alt text "Melee Sauces". Never redraw or recolor the logo.
3. Sauce tabs: absolutely centred in the header (left 50%, translateX -50%), flex with gap 88n, in Oswald 500 at 21n. The buttons read [SAUCE 1 NAME], [SAUCE 2 NAME], [SAUCE 3 NAME], [SAUCE 4 NAME], each with 6n vertical padding. If long names make the tabs run into the logo or the account links, reduce the gap, and say so in the README.
4. Underline: one 2 px white bar with 2 px radius, absolutely positioned 2n below the tab row. It always takes the active tab's width and its offsetLeft as translateX, and moves over 0.6 s with cubic-bezier(0.65, 0, 0.35, 1) on both transform and width. The active tab gets aria-current true.
5. Account links: pushed to the right with margin-left auto, flex with gap 22n, in Oswald 500 at 21n: "Cart", a "|" separator at 0.9 opacity, then "Register".

### 5.6 Bottom controls (fixed UI)

1. SHOP NOW: a link centred horizontally (left 50%, translateX -50%), 36n from the bottom, in Oswald 600 at 21n with letter-spacing 0.2em, and 10n x 16n padding.
2. Arrows: a previous button 36n from the left and a next button 36n from the right, both 30n from the bottom. Each is 52n square with its icon centred. The icons are 28n square SVGs in a 28 x 28 viewBox, white stroke 2 with round caps and joins. The previous arrow is the path M24 14H4 M12 6l-8 8 8 8, and the next arrow is M4 14h20 M16 6l8 8-8 8. Their aria-labels are "Previous sauce" and "Next sauce".

## 6. Idle motion

Every ingredient piece (not the bottle) bobs forever: an alternate infinite ease-in-out keyframe from translateY(-7u) with rotate(base - 3deg) to translateY(+7u) with rotate(base + 3deg). Each piece gets a random duration between 3.2 s and 5.0 s and a random negative delay between 0 and -4 s, so no two pieces move in step.

## 7. Sauce change (measured from the reference)

Only one slide is visible at rest; it has z-index 2 and the others are hidden. When changing from slide A to slide B in direction dir (+1 for next, -1 for previous):

1. Slide B becomes visible under A at z-index 1, and A stays on top at z-index 2.
2. A runs for 970 ms. At time fraction t (0 to 1), its coverage c = cover(t) comes from this measured table, with smoothstep (3k^2 - 2k^3) between neighbouring points. The values are t to c:

| t | 0 | 0.031 | 0.134 | 0.206 | 0.278 | 0.34 | 0.412 | 0.485 | 0.546 | 0.583 | 0.62 | 0.69 | 0.79 | 0.85 | 0.93 | 1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| c | 0 | 0.006 | 0.012 | 0.023 | 0.047 | 0.07 | 0.105 | 0.158 | 0.246 | 0.55 | 0.825 | 0.9 | 0.94 | 0.956 | 0.975 | 1 |

   This gives a slow start (about half the time to cover the first quarter), a rush through the middle and a long soft settle.
3. Covering A: going forward, A is clipped with clip-path inset(0 c x 100% 0 0), so its right edge sweeps from the right of the screen to the left. Going back, it is clipped with inset(0 0 0 c x 100%) instead.
4. A drifts away: all five of A's layers translate on x by -dir x c x 0.14 x the frame width.
5. B arrives with parallax: B's layers start pushed towards the incoming side and settle to 0. The offset is dir x (1 - k) x factor x the frame width, where k = easeOutQuad of (t - 0.5) / 0.42, clamped to 0 to 1, and t keeps counting past 1 until k reaches 1. So B's content starts moving halfway through the sweep and lands about 0.9 s after the click. The factors make the ingredients travel farther than the word: word 0.40, shadow 0.30, bottle 0.15, ingredient 0.55, corner 0.75.
6. Finish: B becomes the current slide, every clip and transform is cleared, and the other slides are hidden. Clicks during a transition are ignored.
7. Ordering: next from the last sauce wraps to Sauce 1 and still plays the forward (right-to-left) direction; previous from Sauce 1 goes to the last sauce. Clicking a tab goes forward when the target is to the right of the current tab and backward when it is to the left. The underline starts moving the moment a change begins.

## 8. Opening sequence

Once document.fonts.ready resolves, the word and the slide layers are laid out again. Then:

| Element | Animation | Delay | Duration | Easing |
|---|---|---|---|---|
| Sauce 1 word layer | translateX from +0.40 x frame width to 0 | 0 | 900 ms | cubic-bezier(0.22, 0.8, 0.3, 1) |
| Sauce 1 shadow layer | from +0.30 x frame width to 0 | 0 | 900 ms | same |
| Sauce 1 bottle layer | from +0.15 x frame width to 0 | 0 | 900 ms | same |
| Sauce 1 ingredient layer | from +0.55 x frame width to 0 | 0 | 900 ms | same |
| Sauce 1 corner layer | from +0.75 x frame width to 0 | 0 | 900 ms | same |
| Logo | opacity 0 to 1 and translate 0 14px to 0 | 250 ms | 1000 ms | same |
| Tabs | the same rise | 330 ms | 1000 ms | same |
| Cart / Register | the same rise | 410 ms | 1000 ms | same |
| Previous arrow | the same rise | 490 ms | 1000 ms | same |
| SHOP NOW | the same rise | 570 ms | 1000 ms | same |
| Next arrow | the same rise | 650 ms | 1000 ms | same |

Use the separate `translate` property for the UI rise, not transform, so the centring transforms on the tabs and SHOP NOW are untouched. Add a 3 s failsafe that finishes any reveal still pending and removes the hidden state.

## 9. Controls

1. Autoplay: every 2600 ms, if the page is visible and no one has interacted in the last 6 s, go to the next sauce (forward).
2. Tabs: go to that sauce.
3. Arrows: previous and next.
4. Keyboard: ArrowLeft and ArrowRight do the same as the arrows.
5. Swipe and drag: on pointerdown over the stage, record x and y. On pointerup anywhere, if the horizontal distance is over 45 px and larger than the vertical distance, a swipe left goes forward and a swipe right goes back.
6. Every user action pauses autoplay for 6 s.

## 10. Tablet and mobile

The mobile layout applies when the viewport is 820 px wide or less, or taller than it is wide.

1. Scene scale: u = min(width / 640, (height - 200) / 620), and the frame is nudged 8 px down. This shows the central part of the design frame: the bottle, the inner ingredients and the word. The two blurred corner pieces fall outside the view.
2. Word on mobile: the word fits 92% of the visible frame width (visible width = min(1440, viewportWidth / u) x 0.92), with the same long-word letter-spacing rule. It stays centred on the same cap line, behind the bottle.
3. UI on mobile: --n becomes 1px.
   1. The header sits 20 px from each side and 16 px from the top, 40 px tall.
   2. The logo is 34 px (34 px tall for a logo image).
   3. Cart and Register are 15 px with a 10 px gap.
   4. The tabs move to a second row, top 52 px, centred, with a 22 px gap at 15 px.
   5. SHOP NOW is 15 px, 22 px from the bottom.
   6. The arrows are 48 px buttons with 24 px icons, 12 px from the bottom and 8 px from the sides.
4. Short landscape phones (for example 844 x 390) keep the desktop layout. The fit-to-height scale keeps the whole composition visible, and --n bottoms out at 0.5px.
5. Nothing scrolls sideways at any size, and every control stays visible and tappable.

## 11. Reduced motion

With prefers-reduced-motion: reduce, the ingredient pieces stop bobbing and hold their base rotation. Sauce changes swap instantly with no wipe or parallax, the underline jumps, there is no opening sequence (everything is visible at once), and autoplay still advances the sauces.

## 12. Acceptance checklist

1. At 1440 x 900 the Sauce 1 slide shows its backdrop color; the Sauce 1 word at 445 px (unless the long-word rule shrinks it) with its cap line centred at y 403.5; the bottle about 595 design px tall, centred near x 704 with top y 138; and the seven ingredient pieces at the Sauce 1 positions, with the two corner pieces blurred.
2. Words never overflow the screen; long sauce names get smaller with tighter tracking.
3. The sauce change takes 970 ms with the slow, fast, soft rhythm of the coverage table. The old slide drifts left and stays as a shrinking strip at the left edge. The new content slides in from the right with the ingredients travelling farther than the word.
4. The underline glides to the active tab.
5. Autoplay cycles Sauce 1, Sauce 2, Sauce 3, Sauce 4 and back to Sauce 1 every 2.6 s and pauses for 6 s after any click, key or swipe.
6. Swiping works on touch screens, and the arrows and tabs work everywhere.
7. The phone layout at 390 x 844 and 360 x 640 shows the nav on two rows, the bottle and word centred, and SHOP NOW with both arrows at the bottom, with no sideways scroll.
8. All images load from local ./assets WebP files, and the fonts load from local ./fonts WOFF2 files.
9. No third-party, stock or hotlinked assets appear anywhere; every asset is generated or supplied for this project and served locally.

## 13. Deliverables

1. index.html in the project folder, with inline CSS and JS, plus the ./assets and ./fonts folders. Include the command to open it locally.
2. The measured crop table written into the code and into the README.
3. QA screenshots with Playwright (the demolab skill's qa_capture script or plain Playwright) at 1440 x 900, 390 x 844 and 360 x 640, saved in ./qa, plus the crop box previews. Review them and fix overlaps or layout problems, then commit the fixes.
4. A short README.md: what was built, sheets generated, number of API calls, actual image cost, the measured boxes, contrast results, every placeholder still unfilled, and anything Ozzie needs to decide.
5. After QA and the README are committed, ask Ozzie for his go, then do the private GitHub repo step from section 0.

Start by running git init and writing .gitignore, read the nano-banana-parallax skill and its layer_pipeline.mjs, check ./brand for the logo and bottle photos, then show Ozzie the sheet plan and cost estimate and wait for his go before generating anything.


Optional: if you run this in Google Antigravity instead of Claude Code, the same prompt works. Antigravity can use its built-in Nano Banana image generation for the sheets, with no .env key needed, and demolab can be installed there with `agy plugin install https://github.com/google-gemini/demolab`. The budget, approval gate, measuring, local only and GitHub rules stay the same.

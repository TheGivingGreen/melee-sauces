# FILL THIS IN FIRST

Show this block to the owner. They fill it in before anything gets generated. Anything still in [BRACKETS] stays on the page as a visible placeholder. Never invent a value to fill a gap.

```
1. Product 1: name [NAME] (giant word: [WORD, 2+ characters]), backdrop colour [HEX], ingredients on the sheet [A], [B], [C]
2. Product 2: name [NAME] (giant word: [WORD]), backdrop colour [HEX], ingredients [A], [B], [C]
3. Product 3: name [NAME] (giant word: [WORD]), backdrop colour [HEX], ingredients [A], [B], [C]
4. Product 4: name [NAME] (giant word: [WORD]), backdrop colour [HEX], ingredients [A], [B], [C]
5. Logo: ./brand/logo.png (for light backgrounds) and, if there is one, ./brand/logo-white.png (for dark backdrops)
6. Tagline for the page title: [TAGLINE]
7. Product reference: ./brand/bottle-ref.png (one official product photo used for every sheet) or ./brand/bottle-1..N.jpg (one per product)
   If there are no photos, describe the look instead: [PRODUCT LOOK, e.g. flat glass flask, short neck, black cap, plain cream label with no text]
8. Brand colours: [PRIMARY HEX] [ACCENT HEX] [INK HEX]. Brand fonts: [UI FONT] [DISPLAY FONT]
9. GitHub repo name: [REPO NAME] (private)
10. Image budget: $[CAP], at most [N] images in total and 3 attempts per sheet
```

Mark anything temporary as STAND-IN (for example "STAND-IN garlic cloves"). Every STAND-IN line goes into the README under "Swap before launch".

## Number of products
- 4 is the default.
- With 3, drop one block. The cycle wraps after slide 3.
- With 5 or more:
  - Add a block for each one.
  - Reuse the Sauce 1 piece layout for the new slides.
  - Check in QA that the tabs still fit. `fitTabs` tightens the gap first, then shrinks the font.

## Swap-friendly rules (keep these in the build)
1. Every product lives in one config array at the top of the script (`SAUCES` in the template): name, word, colour, sheet, boxes, bottle and pieces. To rename or recolour a product, edit only that array.
2. Brand colours and fonts are CSS custom properties in `:root`. No hardcoded colours or font names anywhere else.
3. Backdrops are flat, slightly muted versions of each product's own colour. White text on each one must pass contrast. Report the ratios, and leave the final colours to the owner.

## Melee Sauces example (the first build)
```
1. MELEE OG SAUCE (OG), #8F1522, STAND-IN red chili peppers, garlic cloves, red lotus petals
2. SAUCE 2 (02) PLACEHOLDER, #B3202E, STAND-IN red chili peppers, lime halves, cilantro sprigs
3. SAUCE 3 (03) PLACEHOLDER, #3E5A2E, STAND-IN green jalapenos, garlic cloves, lime halves
4. SAUCE 4 (04) PLACEHOLDER, #5A2340, STAND-IN habanero peppers, mango slices, red onion rings
Logo brand/logo.png + brand/logo-white.png; tagline Small Batch Sauces; product ref brand/bottle-ref.png
Oxblood #8F1522, Chili Red #EB1C3A, Ink #1A1414; Poppins UI, Oswald giant word; repo melee-sauces; $10 / 12 images
```

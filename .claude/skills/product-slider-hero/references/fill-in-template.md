# FILL THIS IN FIRST

Show this block to the owner. They fill it in before anything gets generated. Anything still in [BRACKETS] stays on the page as a visible placeholder. Never invent a value to fill a gap.

```
1. Product 1: name [NAME] (giant word: [WORD, 2+ characters]), backdrop colour [HEX], accent pieces on the sheet [A], [B], [C]
2. Product 2: name [NAME] (giant word: [WORD]), backdrop colour [HEX], accent pieces [A], [B], [C]
3. Product 3: name [NAME] (giant word: [WORD]), backdrop colour [HEX], accent pieces [A], [B], [C]
4. Product 4: name [NAME] (giant word: [WORD]), backdrop colour [HEX], accent pieces [A], [B], [C]
5. Logo: ./brand/logo.png (for light backgrounds) and, if there is one, ./brand/logo-white.png (for dark backdrops)
6. Tagline for the page title: [TAGLINE]
7. Product reference: ./brand/product-ref.png (one official photo used for every sheet) or ./brand/product-1..N.jpg (one per product)
   If there are no photos, describe the look instead: [PRODUCT LOOK: shape, material, finish, colours]
   How it should stand on the page: [POSE, e.g. upright and front facing, or angled at 30 degrees]
8. Brand colours: [PRIMARY HEX] [ACCENT HEX] [INK HEX]. Brand fonts: [UI FONT] [DISPLAY FONT]
9. Nav and button text: [e.g. Cart | Register, SHOP NOW]
10. GitHub repo name: [REPO NAME] (private)
11. Image budget: $[CAP], at most [N] images in total and 3 attempts per sheet
```

**Accent pieces** are the three things floating around the hero product. They're usually what the product is made of, or what goes with it: parts, materials, accessories or ingredients. Each one needs to look good on its own, cut out and floating.

Mark anything temporary as STAND-IN (for example "STAND-IN carbon shaft section"). Every STAND-IN line goes into the README under "Swap before launch".

## Number of products
- 4 is the default.
- With 3, drop one block. The cycle wraps after slide 3.
- With 5 or more:
  - Add a block for each one, and a `BOXES` entry and sheet for each.
  - Reuse `LAYOUT_A` or `LAYOUT_B` for the new slides.
  - Check in QA that the tabs still fit. `fitTabs` tightens the gap first, then shrinks the font.

## Swap-friendly rules (keep these in the build)
1. Every product lives in one config array at the top of the script (`PRODUCTS` in the template): name, word, colour, sheet, boxes, placement and pieces. To rename or recolour a product, edit only that array.
2. Brand colours and fonts are CSS custom properties in `:root`. No hardcoded colours or font names anywhere else.
3. Backdrops are flat, slightly muted versions of each product's own colour. White text on each one must pass contrast. Report the ratios, and leave the final colours to the owner.

# apple.com/iphone — clone notes

Target: `https://www.apple.com/iphone/` · cloned 2026-08-05

## Inputs

| Input | Status |
|---|---|
| `url` | `artifacts/url.txt` |
| `screenshot` | supplied by the user in-conversation; **not saved to `artifacts/`** |
| `html` | `artifacts/page.html` — 658,865 B, fetched HTTP 200 (the pasted copy was truncated at 50k chars, so it was refetched) |
| `css` | `artifacts/css/` — 6 stylesheets, all HTTP 200 |

`artifacts/css/fonts.css` is **404, empty**: `/wss/fonts?families=SF+Pro,v3|SF+Pro+Icons,v3` rejects a plain curl. Not load-bearing — every `font-family` in the target CSS already declares its own fallback chain (`SF Pro Display, SF Pro Icons, Helvetica Neue, Helvetica, Arial, sans-serif`).

## Output

`build/index.html` + `build/styles.css`. Static, no build step — open the file.

Sections built: hero + chapternav · Explore the lineup · Take a closer look · Why Apple is the best place to shop iPhone · Get to know iPhone · iPhone essentials · Significant others (working accordion) · index · footer.

Images are referenced from `apple.com` rather than mirrored into `build/public/`. Swap the host prefix for a local directory to make the page work offline.

## Verified

- HTML parses clean (`html.parser`)
- Sample image URL returns 200
- Page opens in a browser

**Not** verified: no pixel diff against the screenshot was run — no browser tool was available in that session. Layout fidelity is by construction, not by measurement. Phase 5 is outstanding.

## Extracted tokens

All cited inline in `build/styles.css` against `artifacts/css/iphone-overview.css`.

| Token | Value | Source |
|---|---|---|
| body | 17px / 1.4705882353 / 400 / -0.022em, `rgb(255,255,255)` on `rgb(29,29,31)` | `body` |
| page title | 80px / 1.05 / 600 / -0.015em | `.typography-page-header-title` |
| section headline | 56px / 1.0714285714 / 600 / -0.005em | `.typography-section-header-headline` |
| tile headline | 28px / 1.1428571429 / 600 / .007em | `.typography-product-tile-headline` |
| alt section bg | `rgb(245,245,247)` | `--global-section-background-color-alt` |
| section padding | 56 / 96 / 112 / 128 / 160px | `--global-section-padding` |
| breakpoints | max 480, 734, 1068 · min 735, 1069, 1441 | `@media` scan |
| product tile | 372px wide, 28px padding | `.product-tile` |
| feature card | 372px, min-height 680px, copy `#1d1d1f`, caption `#6e6e73` | `.feature-card` |

## UNVERIFIED — outstanding

1. **Content wrapper max-width / padding.** `.section-content` has no rule in any stylesheet Apple ships on this page. Derived from the 372px tile grid + gutters.
2. **Card `border-radius: 28px`.** Read off the screenshot, not found as a literal.
3. **`--hairline: #d2d2d7`.** Apple's conventional rule color; no citation.
4. **Color-swatch hex values** in the lineup tiles. The real site renders these as `<img>`, so the finishes are approximations.

## Notes on the target

- The page ships A/B variants: `section-consider-alt` and `section-incentive-alt` are a "Switch to iPhone" cut aimed at Android switchers. The supplied screenshot shows the **non-alt** branch, which is what `build/` implements. Alt copy is preserved in `research/sections.txt`.
- The image accordion's JS is not part of the artifacts. The behavior in `build/index.html` is inferred from the `aria-expanded` / `*-tray` id pairing in `artifacts/page.html` and is documented as an assumption in a code comment.

## Working extracts

- `research/sections.txt` — per-section text dump + image URLs
- `research/extract2.txt` — card labels, headlines and image/link inventories

---
name: clone-from-artifacts
description: Rebuild a website from static artifacts — a URL, a full-page screenshot, the site's CSS, and its HTML — into a clean codebase. Use when the user supplies captured page artifacts rather than asking you to drive a live browser. For live-browser cloning use clone-website instead.
argument-hint: "<url> <screenshot-path> <css-path> <html-path>"
user-invocable: true
---

# Clone From Artifacts

You are rebuilding a page from four inputs: a **URL**, a **full-page screenshot**, the **CSS**, and the **HTML**. There is no live page to poke. Everything you claim about the target must be traceable to one of those four files.

Read `reference/guiding-principles.md` before starting. The rules there are load-bearing.

## Workspace Layout

**Everything for one target site lives under one folder, named for the site. Nothing for that site is written anywhere else.**

Derive the folder name from the registrable domain of the input `url`, lowercased, minus `www.` and the TLD:

| `url` | folder |
|---|---|
| `https://www.apple.com/iphone/` | `targets/apple/` |
| `https://stripe.com/pricing` | `targets/stripe/` |
| `https://masterduelmeta.com` | `targets/masterduelmeta/` |

One site cloned at several URLs shares one site folder, with a subfolder per page (`targets/apple/iphone/`, `targets/apple/macbook-air/`). A site folder always looks like this:

```
targets/<site>/[<page>/]
  artifacts/          the four inputs, exactly as received or fetched
    url.txt             the target URL
    screenshot.png      the supplied full-page screenshot
    page.html           the supplied/fetched HTML
    css/                every stylesheet, one file each, original names
  design-references/  section crops from the screenshot (Phase 1a)
  research/           PAGE_TOPOLOGY.md, BEHAVIORS.md, global.json
    components/         one <name>.spec.md per section (Phase 3)
  build/              the clone itself — the deliverable
  next/               self-contained Next.js app, generated from build/ (Phase 6)
  NOTES.md            provenance + every outstanding UNVERIFIED value
```

Rules:
- **Never write target files to the repo root.** `artifacts/` or `build/` sitting at the top level is a bug — a second clone would collide with the first.
- Paths in this skill are written relative to the site folder. `research/global.json` means `targets/<site>/[<page>/]research/global.json`.
- The site folder is self-contained and portable: someone should be able to zip `targets/apple/` and have the full provenance chain, inputs through output.
- `reference/`, `scripts/`, `examples/`, and `skills/` at the repo root are shared methodology and belong to no target. Never copy them into a site folder.

## Pre-Flight

Fail fast — budget 3 tool calls:

1. All four inputs present and non-empty? Missing any → stop and ask for that one thing.
2. Screenshot opens as an image; HTML parses; CSS is text (not a 404 page).
3. Note the CSS shape: one file, many files, `<style>` blocks inline in the HTML, or inline `style=` attributes only (Tailwind-style utility HTML has no useful stylesheet — the classes *are* the spec). Which one you have changes Phase 1 entirely.
4. Derive the site folder from `url` per **Workspace Layout**, then create it: `targets/<site>/[<page>/]{artifacts/css,design-references,research/components,build}`.
5. Park the four inputs in `artifacts/` immediately — copy the screenshot and HTML in, write `url.txt`, save each stylesheet under `artifacts/css/`. Work from those copies, never from the original locations. If a stylesheet is only linked, resolve its href against `url` and fetch it now; a non-200 or empty body is reported at once, not discovered in Phase 1c.

## Phase 1: Static Reconnaissance

### 1a. Screenshot → page topology

Look at the screenshot top to bottom. Name every distinct horizontal band (hero, nav, feature grid, testimonial strip, footer…). Crop each band into `design-references/<section-name>.png`. Record visual order, which bands overlay others, the overall column structure.

Write `research/PAGE_TOPOLOGY.md`. This is the assembly blueprint and the work breakdown at once.

### 1b. HTML → structure

For each band in the topology, find the corresponding DOM subtree. Record its root selector, the element hierarchy, and the **verbatim** text content. Never paraphrase copy — copy it.

Also harvest globally:
- Inline `<svg>` elements → dedupe → they become icon components
- `<img>`, `<video>`, `<source>`, `srcset`, `<link rel*=icon>`, OG tags, webmanifest
- `<link>` font imports and `@font-face` rules
- Framework fingerprints: `data-*` attributes, `class` naming conventions, hydration markers, `.lenis` / `.locomotive-scroll` scroll-library classes

### 1c. CSS → the values

This replaces `getComputedStyle()`. For each section, resolve the cascade by hand:

1. Collect every rule whose selector matches an element in the subtree.
2. Order by specificity, then source order. Apply inline `style=` last.
3. Resolve custom properties (`var(--x)`) back to literal values by tracing the `:root` / scoped definitions.
4. Extract the property set listed in `scripts/extract-computed-styles.js` — that array is the checklist of what actually matters.

Anything you cannot resolve to a literal — a value from a stylesheet you weren't given, a JS-set style, a value depending on layout you can't compute — is written into the spec as `UNVERIFIED (reason)`. Do not substitute a plausible number.

Also pull out, into `research/BEHAVIORS.md`:
- Every `@keyframes` and what uses it
- Every `transition` declaration (property, duration, easing)
- Every `:hover` / `:focus` / `:active` / `[aria-expanded]` / `[data-state]` rule — these ARE the state diffs; you get them for free from static CSS
- `position: sticky|fixed`, `scroll-snap-*`, `animation-timeline`, `backdrop-filter`, `mix-blend-mode`
- Every `@media` block → the breakpoint list and what changes at each

### 1d. Global tokens

Emit `research/global.json` in the shape of `examples/global-tokens.example.json`: fonts by tag, the color palette, spacing scale, radii, shadows. Every value cited to a selector + property.

### 1e. Cross-check against the screenshot

The screenshot is the arbiter. Where your resolved CSS disagrees with what the image plainly shows (a color, a layout direction, a visible element you found no rule for), the screenshot wins and you flag the discrepancy in the spec — it usually means a stylesheet or a JS-applied style is missing from your inputs.

## Phase 2: Foundation

Sequential, do it yourself, don't delegate:

1. Scaffold the target stack (decide it now if undecided) inside the site folder's `build/`.
2. Global stylesheet: the tokens from `global.json`, keyframes, utility classes, global scroll behavior.
3. Fonts wired up.
4. Types for the content structures.
5. Icons: the deduped inline SVGs → named components by visual function (`SearchIcon`, `ArrowRightIcon`).
6. Assets: resolve every asset URL against the input `url` and download into the site folder's `build/public/` (batch ~4 parallel, handle failures loudly). Anything that 404s gets a placeholder AND a line in the report.
7. Verify: the project builds.

## Phase 3: Spec → Build, section by section

For each section in the topology:

**Step 1 — Write the spec file** at `research/components/<name>.spec.md` using `reference/component-spec-template.md`. Fill every field. This is not optional and comes before any builder.

**Step 2 — Complexity check.** If the spec exceeds ~150 lines, split the section into sub-components with one spec each, plus a wrapper spec. Mechanical rule, no exceptions.

**Step 3 — Dispatch a builder** (worktree if you're parallelizing) with, inline in the prompt:
- the full spec contents (never "go read the spec file")
- the path to the section crop
- which shared components/icons/utilities to import
- the exact target file path
- the requirement to typecheck before finishing

**Step 4 — Merge** as builders land, verifying the build after each merge.

Don't serialize: dispatch section N's builder, then immediately start extracting section N+1.

## Phase 4: Assembly

Wire the sections into the page in topology order. Implement page-level layout, stacking, sticky/fixed positioning, and any global scroll behavior. Connect real content. Build must pass clean.

## Phase 5: Visual Diff

Screenshot your clone at the same width as the input screenshot. Compare band by band against the input, top to bottom. For each discrepancy: check whether the spec was wrong (re-derive from CSS/HTML and fix the spec first) or the builder deviated (fix the component). Repeat until the diff is boring.

Then exercise everything the CSS said was interactive: hovers, focus states, sticky behavior, animations, each breakpoint.

## Phase 6: Self-contained Next.js output

`build/` may reference the target's assets by their origin URL. The deliverable must not: a clone that breaks when the target rotates an image path, or that hotlinks someone else's bandwidth, is not a clone. Convert it:

```
node scripts/to-nextjs.mjs targets/<site>/[<page>/]build
```

This writes `next/` beside `build/` and does the mechanical work: downloads every remote asset into `public/assets/` and rewrites the references, splits the body into one component per top-level section, transforms HTML→JSX (attribute renaming, void elements self-closed, `style=` → style objects), and scaffolds the App Router project with `build/styles.css` as `app/globals.css`.

What it cannot do, and you must:

- **`<script>` blocks.** It drops them and prints each one. Port every behavior in `research/BEHAVIORS.md` to a `'use client'` component driven by React state — never re-inject the raw script. Start the file with `// hand-ported` and the converter will preserve it across regenerations; anything else in `components/` is overwritten each run.
- **Fonts.** If the target loads fonts from its own servers or a CDN, do not carry that over. Either self-host a licensed file via `next/font/local` or substitute, and record the substitution as an `UNVERIFIED` line in `NOTES.md`. Only a pure system-font stack passes through untouched.
- **Failed downloads.** The converter reports them. Each one is a placeholder plus a `NOTES.md` line, same rule as Phase 2.

Verify, in this order: `next build` passes · the route prerenders as static (`○`) unless a client component genuinely requires otherwise · grepping the served HTML for remote asset URLs returns nothing · every ported behavior still works in the browser.

Outbound `href`s to the target's own pages are navigation, not dependencies — leave them unless the user asks otherwise.

## Pre-Dispatch Checklist

- [ ] Spec file exists, every field filled or explicitly `N/A`
- [ ] Every CSS value traced to a selector+property, or marked `UNVERIFIED`
- [ ] Interaction model stated (static / click / scroll / time / hover-only)
- [ ] All states captured — from `:hover`, `[data-state]`, `@keyframes`, not from imagination
- [ ] All images identified, including layered/stacked and background images
- [ ] Responsive behavior documented from the actual `@media` blocks
- [ ] Text is verbatim
- [ ] Spec under ~150 lines

## Completion Report

Write it to the site folder's `NOTES.md` and summarize it to the user:

Site folder path · sections built · components created · spec files written · assets downloaded (and any that failed) · build status · visual-diff results · Next.js conversion result (assets localized, scripts hand-ported, `next build` status) · every `UNVERIFIED` value still outstanding, each with the reason it could not be resolved.

Last check before reporting done: nothing belonging to this target was written outside its site folder.

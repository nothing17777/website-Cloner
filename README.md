# Website-Cloner

Rebuild **any** webpage from **static artifacts** — no live browser required — and emit a self-contained Next.js app you can deploy and edit.

Nothing here is tied to a particular site. You point it at a URL, hand it four files, and it namespaces the whole job under `targets/<site>/` — landing pages, docs sites, dashboards, marketing pages, whatever you can capture. The apple.com/iphone clone in this repo is just the worked example.

The clone runs on four inputs — but **you only have to give it the URL.** It captures the rest itself:

| Input | Where it comes from |
|---|---|
| `url` | You |
| `screenshot` | You, if you have a full-page capture you like — otherwise taken for you, after scrolling so lazy content renders |
| `css` | Fetched — every stylesheet the page loads, `@import` chains and inline `<style>` included |
| `html` | Fetched — the **rendered** DOM from a real browser, not the server's shell |

You get back a runnable front-end codebase reproducing that page.

## How to use it

**Setup, once:**

```bash
npm install     # installs playwright + a chromium build
```

**Then open Claude Code in this repo and give it a URL — with or without your own screenshot:**

```
/clone-from-artifacts https://stripe.com/pricing
/clone-from-artifacts https://stripe.com/pricing ~/Downloads/pricing.png
```

Or just talk to it — *"clone https://stripe.com/pricing, here's the full-page screenshot"* — and it runs the same workflow. The HTML and CSS are always fetched for you; the screenshot is only yours to supply if you want it to be.

**The remaining two artifacts are optional overrides**, for when capture can't reach what you want — a page behind a login, a specific interaction state, a design that's since changed. Anything you pass is used verbatim and never overwritten:

```
/clone-from-artifacts <url> [screenshot-path] [css-path] [html-path]
```

**What happens.** The agent derives a target folder from the URL's domain — `stripe.com/pricing` → `targets/stripe/pricing/` — captures the artifacts into its `artifacts/`, crops the screenshot into section references, resolves the CSS cascade by hand, writes a spec per section, dispatches a builder per spec, assembles the page, visually diffs it against the screenshot, then converts the result into that folder's `next/`.

The capture step is a plain script if you want it on its own:

```bash
node scripts/fetch-artifacts.mjs https://stripe.com/pricing
```

Every site you clone gets its own folder. They never collide, and nothing for a target is written outside it.

**4. Run it:**

```bash
cd targets/<site>/<page>/next
npm install && npm run dev
```

### Worked example

Running `/clone-from-artifacts https://www.apple.com/iphone/` produces [`targets/apple/iphone/`](targets/apple/iphone/) and this page — one page, the one you pointed at. Every image is served from `public/assets/`; nothing is fetched from apple.com at runtime, though the nav links still point at the real site:

![Cloned apple.com/iphone rendered by the generated Next.js app](docs/example-apple-iphone.png)

## Why artifacts, not a live browser session

The browser is used **once**, to capture. Everything after that reads the four files.

That's deliberate. A cloner that stays attached to the live page re-queries it whenever it's unsure, and its output silently depends on whatever the site was serving that minute. Capturing first makes the run reproducible, reviewable, and re-runnable offline — and it forces every value to be *derived and cited* from an artifact, or explicitly marked unknown.

| Live-session technique | What this project does instead |
|---|---|
| `getComputedStyle()` per element | Parse the captured CSS, match selectors against the captured DOM, cascade by hand |
| Hover / click / scroll sweeps | Read `:hover`, `:focus`, `@keyframes`, `transition`, `scroll-snap`, `position: sticky` out of the CSS |
| Screenshots per section | Crop bands out of the single full-page screenshot |
| Reading assets off the live DOM | Resolve every `src` / `srcset` / `url(...)` against `url` and fetch over HTTP |
| Resizing the viewport | Read every `@media` block and derive the breakpoints |

The rule that makes it work: **a value you cannot trace to a selector and property is written as `UNVERIFIED`, never guessed.** See [reference/guiding-principles.md](reference/guiding-principles.md).

## Workflow

Driven by the [`clone-from-artifacts`](skills/clone-from-artifacts/SKILL.md) skill:

1. **Static reconnaissance** — screenshot → page topology; HTML → structure and verbatim copy; CSS → resolved values, behaviors, and design tokens. The screenshot is the arbiter when they disagree.
2. **Foundation** — scaffold, global stylesheet, fonts, icons, assets.
3. **Spec → build** — one spec file per section, then a builder agent per spec. Never hand a builder a vague section; hand it exact values.
4. **Assembly** — wire sections in topology order.
5. **Visual diff** — compare band by band against the input screenshot until the diff is boring.
6. **Next.js output** — convert to a self-contained app (below).

## Static clone → self-contained Next.js

```bash
node scripts/to-nextjs.mjs targets/<site>/<page>/build
```

Writes `next/` beside `build/` and:

- downloads **every** remote asset into `public/assets/` and rewrites the references, so the output has zero runtime dependency on the target's servers
- splits the body into one component per top-level section
- transforms HTML → JSX (attribute renaming, void elements self-closed, `style="…"` → style objects)
- scaffolds an App Router project with the clone's stylesheet as `app/globals.css`

It **drops `<script>` blocks and prints them** — port those to `'use client'` components driven by React state. Start such a file with `// hand-ported` and it survives regeneration; everything else in `components/` is rewritten on each run.

Fonts loaded from the target's own servers are not carried over. Self-host a licensed file via `next/font/local` or substitute, and record the substitution.

## Layout

```
reference/    methodology — principles, spec template, inspection checklist
scripts/      fetch-artifacts.mjs (url → the four inputs)
              to-nextjs.mjs (static clone → Next.js app)
              + browser-injectable extractors
examples/     example extractor output (the JSON shape to emit)
skills/       the clone-from-artifacts workflow
targets/      one folder per cloned site — nothing for a target lives outside it
  <site>/[<page>/]
    artifacts/          the four inputs, exactly as received
    design-references/  section crops from the screenshot
    research/           topology, behaviors, tokens, per-section specs
    build/              the static clone
    next/               the generated Next.js app
    NOTES.md            provenance + outstanding UNVERIFIED values
```

Downloaded assets under `next/public/assets/` are gitignored — they're third-party binaries and fully regenerable by rerunning the converter.

The folder name comes from the URL's registrable domain, minus `www.` and the TLD — `https://stripe.com/pricing` → `targets/stripe/pricing/`, `https://linear.app` → `targets/linear/`. Several pages of one site share a site folder.

## What it handles

Works well on anything whose appearance is carried by HTML and CSS: marketing and landing pages, docs sites, pricing pages, blogs, dashboards, component galleries. Utility-class HTML (Tailwind and friends) works too — there the classes *are* the spec, and the reconnaissance phase adapts.

Where you should expect manual work:

| Situation | What happens |
|---|---|
| Client-rendered SPA | Handled — capture runs a real browser and dumps the rendered DOM |
| Behavior driven by the site's own JS | The converter drops `<script>` blocks; you port the behaviors it lists to client components |
| `<canvas>` / WebGL / video-driven scenes | Not reconstructible from CSS — the screenshot tells you they exist, and they're reported as `UNVERIFIED` |
| A whole multi-page site | One page per run. Run it per URL — pages of one site share a site folder — but nothing yet stitches them into a single app with internal routing |
| Licensed webfonts | Not carried over; substitute or self-host a file you have rights to |
| Auth-walled, bot-walled, or geo-varying pages | Automatic capture can't reach these — capture them yourself and pass the paths |

## Reproducing the bundled example

[`targets/apple/iphone/`](targets/apple/iphone/) — 11 components, 35 assets localized, the image accordion ported to a client component, `next build` passes and `/` prerenders as static.

```bash
cd targets/apple/iphone/next
npm install
node ../../../../scripts/to-nextjs.mjs ../build   # repopulate public/assets/
npm run dev
```

## Status

Stack for generated clones is Next.js App Router + plain CSS. Tailwind is not wired in; the clone's own stylesheet carries over verbatim.

Clones here are for study. They reproduce third-party content and branding — don't deploy one publicly as if it were the original.

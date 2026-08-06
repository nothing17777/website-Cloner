# website-Cloner

Rebuild **any** webpage from **static artifacts** — no live browser required — and emit a self-contained Next.js app you can deploy and edit.

Nothing here is tied to a particular site. You point it at a URL, hand it four files, and it namespaces the whole job under `targets/<site>/` — landing pages, docs sites, dashboards, marketing pages, whatever you can capture. The apple.com/iphone clone in this repo is just the worked example.

You supply four inputs:

| Input | What it is |
|---|---|
| `url` | The target page URL — used to resolve relative asset paths |
| `screenshot` | A full-page screenshot of the target |
| `css` | The target's stylesheet(s), as text |
| `html` | The target's rendered DOM, as text |

You get back a runnable front-end codebase reproducing that page.

## How to use it

**1. Collect the four inputs.** On the target page: save the full-page screenshot, save the rendered DOM (DevTools → Elements → right-click `<html>` → Copy outerHTML), and save each stylesheet from the Network tab. Drop them anywhere — the skill copies them into the target folder itself.

**2. Open Claude Code in this repo and give it the prompt:**

```
/clone-from-artifacts <url> <screenshot-path> <css-path> <html-path>
```

Or in plain language, if you'd rather not use the slash command:

> Clone `<url>` from these artifacts. Screenshot is at `<screenshot-path>`,
> the CSS at `<css-path>`, the HTML at `<html-path>`. Follow the
> clone-from-artifacts skill through Phase 6 so I get a self-contained
> Next.js app.

**3. What happens.** The agent derives a target folder from the URL's domain — `stripe.com/pricing` → `targets/stripe/pricing/` — parks your four files in its `artifacts/`, crops the screenshot into section references, resolves the CSS cascade by hand, writes a spec per section, dispatches a builder per spec, assembles the page, visually diffs it against your screenshot, then converts the result into that folder's `next/`.

Every site you clone gets its own folder. They never collide, and nothing for a target is written outside it.

**4. Run it:**

```bash
cd targets/<site>/<page>/next
npm install && npm run dev
```

### Worked example

Running the above against `https://www.apple.com/iphone/` — with the four artifacts in `~/Downloads/` — produces [`targets/apple/iphone/`](targets/apple/iphone/) and this page. Every image is served from `public/assets/`; nothing is fetched from apple.com at runtime:

![Cloned apple.com/iphone rendered by the generated Next.js app](docs/example-apple-iphone.png)

## Why artifacts instead of a live browser

A live-browser cloner can call `getComputedStyle()` on the real page. This one can't — so every value has to be *derived* and *cited*, or explicitly marked unknown.

| Live-browser technique | What this project does instead |
|---|---|
| `getComputedStyle()` per element | Parse the supplied CSS, match selectors against the supplied HTML, cascade by hand |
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
scripts/      to-nextjs.mjs + browser-injectable extractors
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
| Client-rendered SPA | Capture the *rendered* DOM, not the empty shell the server returns, or there's nothing to clone |
| Behavior driven by the site's own JS | The converter drops `<script>` blocks; you port the behaviors it lists to client components |
| `<canvas>` / WebGL / video-driven scenes | Not reconstructible from CSS — the screenshot tells you they exist, and they're reported as `UNVERIFIED` |
| Licensed webfonts | Not carried over; substitute or self-host a file you have rights to |
| Auth-walled or geo-varying pages | Fine, as long as you captured the artifacts while looking at what you want cloned |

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

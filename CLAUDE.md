# webClonerClaude

## Project Goal

Build a tool/agent workflow that takes **four static inputs** and produces a working clone of a website:

1. `url` — the target page URL (for reference and for resolving relative asset paths)
2. `screenshot` — a full-page screenshot image of the target
3. `css` — the target's stylesheet(s), as text
4. `html` — the target's rendered DOM/HTML, as text

Output: a runnable front-end codebase (template) reproducing that page, that the user can then play with.

**Key difference from the parent `websiteCloner` project:** that one drives a live browser via MCP and calls `getComputedStyle()` on the real page. This project has no live page — it only has static artifacts. Everything here is the *methodology* from that project, re-cut for the artifact-in / clone-out model.

## What changes when there's no live browser

| Live-browser technique | Artifact-mode replacement |
|---|---|
| `getComputedStyle()` per element | Parse the supplied CSS + match selectors against the supplied HTML; cascade manually. Values you cannot resolve are `UNVERIFIED` — never guess. |
| Scroll / click / hover sweeps | Read the CSS for `:hover`, `:focus`, `@keyframes`, `transition`, `animation-timeline`, `scroll-snap`, `position: sticky`; read the HTML for framework hooks (`data-*`, `aria-expanded`, IntersectionObserver-ish class names). Behavior you can't prove is documented as an assumption, not invented. |
| Screenshots per section | Crop regions out of the single full-page screenshot, one per section. |
| Downloading assets from the live DOM | Resolve every `src`/`srcset`/`url(...)` against `url` and fetch over HTTP. |
| Responsive sweep at 3 widths | Read every `@media` block in the CSS and derive the breakpoints + what each one changes. |

The single most valuable idea carried over: **extract → write a spec file → dispatch a builder from that spec**. Never hand a builder a vague section; hand it exact values.

## Files here

| Path | What it is | Why it's here |
|---|---|---|
| `skills/clone-from-artifacts/SKILL.md` | The main workflow, rewritten for the 4-input model. The primary deliverable of this folder. | This is the pipeline the app implements/drives. |
| `reference/guiding-principles.md` | The 9 principles + the "what NOT to do" failure list, lifted from the original skill. | These are hard-won; they prevent the expensive rewrites. |
| `reference/component-spec-template.md` | The spec-file template a builder agent receives. | The contract between extraction and construction. |
| `reference/inspection-checklist.md` | Verbatim from the original project's `INSPECTION_GUIDE.md` — what to capture for tokens, components, layout. | Good coverage checklist; still ~90% valid statically. |
| `scripts/extract-computed-styles.js` | Browser-injectable DOM walker that dumps exact computed styles as JSON. | Optional live pass. Also documents the exact property list worth extracting — reuse that list when parsing static CSS. |
| `scripts/extract-assets.js` | Browser-injectable asset/font/favicon enumerator. | Same: shows the asset shapes to hunt for in static HTML. |
| `scripts/fetch-artifacts.mjs` | Drives a real browser to capture the four inputs from a URL alone: rendered DOM, every stylesheet, full-page screenshot. | Makes the URL the only required input; a plain fetch would return the shell for client-rendered pages. |
| `scripts/to-nextjs.mjs` | Converts a target's `build/` (static HTML+CSS clone) into a self-contained Next.js App Router app in `next/`. Downloads every remote asset locally and rewrites references. | Phase 6 of the skill. Makes the output deployable to Vercel with zero dependency on the target's servers. |
| `examples/global-tokens.example.json` | Real extraction output from a previous clone (masterduelmeta). | Shows the JSON shape the extractor should emit. |
| `targets/<site>/[<page>/]` | One folder per cloned site — inputs, research, and the clone itself. | Everything for a target is namespaced under its own folder; nothing for a target is written outside it. See **Workspace Layout** in the skill. |

## Not carried over (deliberately)

- The Next.js/shadcn scaffold (`ai-website-cloner-template/`) — the user is building their own template.
- Multi-platform skill sync scripts (`sync-skills.mjs`, `sync-agent-rules.sh`) — Claude-only here.
- The full-page screenshot Chrome extension — the screenshot is an *input* to this project, not something it captures.
- Docker/compose, ESLint config, worktree merge plumbing — reintroduce only if the target stack needs them.

## Stack decision (open)

The workflow below is stack-agnostic. Pick a target output stack before Phase 2 and stick to it; the original used Next.js App Router + Tailwind + shadcn/ui, which is a reasonable default if you have no reason otherwise.

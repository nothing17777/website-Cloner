# Component Spec Template

One file per component at `research/components/<component-name>.spec.md`. Every field filled, or explicitly `N/A`. Think twice before marking States & Behaviors `N/A` — even a footer has link hovers.

Every CSS value carries its source: the selector and property it came from, or the marker `UNVERIFIED (reason)`.

```markdown
# <ComponentName> Specification

## Overview
- **Target file:** `src/components/<ComponentName>.tsx`
- **Section crop:** `design-references/<name>.png`
- **Source selector:** `<the root selector in the input HTML>`
- **Interaction model:** static | click-driven | scroll-driven | time-driven | hover-only
  (state the evidence: e.g. "scroll-driven — `scroll-snap-type: y mandatory` on `.panels`")

## DOM Structure
<element hierarchy — what contains what, with the classes that carry styling>

## Resolved Styles
<Cascade-resolved literal values. `var()` traced back to literals. Source in parens.>

### Container
- display: flex            (`.hero` → display)
- padding: 96px 24px       (`.hero` → padding)
- maxWidth: 1200px         (`.hero > .inner` → max-width)

### <Child element 1>
- fontSize: 48px           (`.hero h1` → font-size)
- lineHeight: 56px         (`.hero h1` → line-height)
- color: #0F172A           (`--fg` at `:root`, via `.hero h1` → color)

### <Child element N>
...

## States & Behaviors

### <Behavior name, e.g. "Card hover lift">
- **Trigger:** `.card:hover`
- **State A (before):** transform: none, boxShadow: 0 1px 2px rgba(0,0,0,.06)
- **State B (after):** transform: translateY(-4px), boxShadow: 0 12px 24px rgba(0,0,0,.12)
- **Transition:** transform 200ms cubic-bezier(.4,0,.2,1), box-shadow 200ms ease
- **Implementation approach:** CSS transition | IntersectionObserver | animation-timeline | JS listener
- **Confidence:** from CSS | inferred from HTML hooks | UNVERIFIED

## Per-State Content (if applicable)

### State: "Featured"
- Title: "..."
- Cards: [{ title, description, image, link }, ...]

### State: "Productivity"
- ...

## Assets
- Background: `public/images/<file>.webp`  (from `.hero` → background-image, resolved against <url>)
- Overlay: `public/images/<file>.png`      (`<img class="overlay">`, position: absolute, z-index 2)
- Icons: `<ArrowRightIcon>`, `<SearchIcon>` from `icons.tsx`

## Text Content (verbatim)
<copy-pasted from the input HTML, not paraphrased>

## Responsive Behavior
- **Base:** <layout>
- **@media (max-width: 1024px):** <exact declarations that change>
- **@media (max-width: 640px):** <exact declarations that change>
- **Breakpoints present in CSS:** <list every one that touches this component>

## Open Questions / UNVERIFIED
- <value or behavior that could not be resolved from the supplied artifacts, and why>
```

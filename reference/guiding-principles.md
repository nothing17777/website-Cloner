# Guiding Principles

Carried over from the `clone-website` skill and adapted for artifact-based cloning. These separate a successful clone from a "close enough" mess.

## 1. Completeness Beats Speed

Every builder agent must receive **everything** it needs: the section crop, exact CSS values, asset paths, verbatim text, component structure. If a builder has to guess a color, a font size, or a padding value, extraction failed. Spend the extra minute.

## 2. Small Tasks, Perfect Results

Given "build the entire features section," an agent approximates spacing and guesses sizes and ships something clearly wrong. Given one focused component with exact values, it nails it.

**Complexity budget:** spec over ~150 lines → split the section. Mechanical check; "but it's all related" does not override it.

## 3. Real Content, Real Assets

Extract actual text, images, videos, and SVGs. This is a clone, not a mockup. Only generate content when it is clearly server-generated and unique per session.

**Layered assets matter.** What looks like one image is often a background gradient + a foreground mockup PNG + an overlay icon. Enumerate every `<img>` and every `background-image` in a container's whole subtree, including absolutely-positioned overlays. A missing overlay makes the clone look empty even when the background is right.

## 4. Foundation First

Nothing gets built until global CSS tokens, fonts, types, and global assets exist. Sequential and non-negotiable. Everything after it can be parallel.

## 5. Extract How It Looks AND How It Behaves

A page is not a screenshot. In artifact mode, behavior comes from reading the CSS rather than driving the browser — and static CSS is generous: `:hover`, `:focus`, `[data-state]`, `@keyframes`, `transition`, `animation-timeline`, `scroll-snap-type`, `position: sticky` all spell out their own before/after states. Mine them. What only JavaScript can tell you (scroll listeners, IntersectionObserver thresholds) is an **assumption you label as one**, not a value you invent.

Behaviors to hunt for: nav that changes past a scroll threshold · viewport-entry animations with stagger · scroll-snap · parallax · animated hover states (duration and easing matter, not just the end value) · dropdown/modal/accordion enter-exit · scroll progress indicators · auto-cycling carousels · per-section theme flips · tab/pill content switching · scroll-driven tab switching · smooth-scroll libraries (Lenis, Locomotive).

## 6. Identify the Interaction Model Before Building

The single most expensive mistake: building click-driven UI when the original is scroll-driven, or vice versa. It costs a rewrite, not a CSS tweak.

Statically, decide from evidence: `scroll-snap-*`, `position: sticky`, `animation-timeline`, or IntersectionObserver-shaped class toggles ⇒ scroll-driven. `:checked`/`[aria-selected]`/`[data-state=active]` selectors driving visibility ⇒ click-driven. Write the verdict into the spec explicitly: `INTERACTION MODEL: scroll-driven, sticky sidebar + IntersectionObserver (inferred)`.

## 7. Extract Every State, Not Just the Default

Tabbed content has content per tab. Headers differ at scroll 0 vs 100. Cards have hover effects. Capture all of them. For each state record: what triggers it, the full before/after property set, and the transition (duration + easing + which properties).

## 8. Spec Files Are the Source of Truth

Every component gets a spec file before any builder is dispatched. It is the contract between extraction and construction, and an auditable artifact when something looks wrong later. Dispatching without one means the builder gets whatever you remember, and it will guess to fill the gaps.

## 9. Build Must Always Compile

Every builder typechecks before finishing. You verify the full build after every merge. A broken build is never acceptable, even temporarily.

---

# What NOT to Do

Each of these cost hours of rework on a previous clone.

- **Don't build click-based tabs when the original is scroll-driven** (or vice versa). Settle the interaction model from evidence first. #1 most expensive mistake.
- **Don't extract only the default state.** If tabs show "Featured" in the screenshot, the other tabs' content still exists in the HTML — find it.
- **Don't miss overlay/layered images.** Background + foreground mockup = two assets.
- **Don't build HTML mockups of content that's actually a `<video>`, Lottie, or canvas.** Check the tag first.
- **Don't approximate CSS classes.** "Looks like `text-lg`" is wrong when the resolved line-height is 24px and the utility gives 28px.
- **Don't build one monolithic commit.** Incremental progress with a verified build at each step is the entire point.
- **Don't reference docs from builder prompts.** Spec goes inline. A builder should never need to open another file.
- **Don't skip asset extraction.** Without the real images and fonts the clone looks fake no matter how perfect the CSS is.
- **Don't give a builder too much scope.** A long builder prompt is a signal to split, not to push on.
- **Don't bundle unrelated sections into one agent.** A CTA and a footer are different components.
- **Don't skip responsive extraction.** Every `@media` block is free information; read them all.
- **Don't forget smooth-scroll libraries.** Default browser scrolling feels different and the user spots it immediately.
- **Don't dispatch a builder without a spec file.**
- **Don't fabricate a value you couldn't resolve.** Mark it `UNVERIFIED` and say why. A flagged gap is fixable; a plausible-looking wrong number is not.

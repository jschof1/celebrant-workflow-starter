# Layered celebrant site playbook

This is how to meet the visual floor. It is based on the Elizabeth (Liz) Ward redesign (3 December 2026, `jschof1/celebrant-liz-ward`, commit 49ccf9d). Jack's verdict was that it was "so much better" than the flat first build. Copy the patterns, not Liz's assets, words or colours.

Reference files in that repo:
- Scene helpers: `site/build.mjs` (`layer`, `scrim`, `motif`, `print`, `rainbow`, `close`, `heroEntrance`).
- Background pipeline: `site/scripts/make-backgrounds.mjs` and `site/src/backgrounds.json`.
- Motion: `site/public/site.js`.
- Scene CSS: `site/public/styles.css`.
- Asset record: `docs/assets/asset-manifest.md`.
- Critique history: `docs/qa/quality-loop.md`.

## 1. Build every section as a scene

A section is a stack of layers, back to front:

1. **Background layer.** A full-bleed `<picture>` with `object-fit: cover`. It bleeds past the section (`inset: -12% 0`; a hero uses `-14% 0 0`) so parallax never shows an edge.
2. **Scrim.** A CSS gradient chosen per section for text contrast. Several gradients can be combined in one value.
3. **Mid layer.** Painted motifs or SVG line art at their own depth.
4. **Content.**
5. **Foreground.** For example, painted grasses over the bottom edge of the hero.

Then vary the content between sections:

- tilted "prints" (client photos with a paper border and a slight rotation)
- an arch or portrait
- cards
- a pinned horizontal strip
- masonry

Every page needs a background hero and at least two more background sections. Alternate light and dark sections and change the layout from one section to the next.

## 2. Backgrounds: client photos first, generated art to fill gaps

- Use the client's strongest photos as backgrounds. Bake a grade into the image with ImageMagick:
  - duotone: `-colorspace gray -sigmoidal-contrast 3x50% +level-colors <dark>,<light>`
  - warm: `-modulate 100,90 -fill <accent> -colorize 9%`

  A grade ties mixed-quality photos to the palette.
- Art-direct two crops per background, landscape (1000/1680) and phone portrait (640/960), in AVIF and WebP, chosen with `<source media>`. Record each crop as fractions of the source in a JSON spec so it can be rebuilt.
- Fill gaps with codex-imagen paintings. Prompt patterns that worked:
  - "leave the entire left half calm and low-detail for overlaid text"
  - name the exact palette hex values
  - "no text, letters, logos, watermarks; no people, faces, priests, churches or religious symbols"
  - for motifs, "completely flat uniform cream #XXXXXX background"
- Key motif backgrounds to alpha. Take the difference from the flat colour, then `-level 0,22%`, then `copyopacity`. Never rely on `mix-blend-mode: multiply`: it shows rectangles over photos and gradients.
- Tile paper textures as 600px mirrored 2×2 tiles so the repeat has no seams.
- Record every prompt, source, crop, grade and page in `docs/assets/asset-manifest.md`.

## 3. Motion that stays fast

- **The hero entrance is CSS only, never JavaScript.**
  - Use keyframes on the individual `translate`, `scale`, `opacity` and `clip-path` properties. These compose with GSAP's transform, so parallax still works afterwards.
  - Split heading words into masked spans at build time and keep an `aria-label` on the heading.
  - Fade from `opacity: 0.01`, not 0. Chrome does not count opacity-0 text as painted, and a 0 start pushed LCP to around 4 s.
- **Load the scroll library late.**
  - Self-host GSAP, ScrollTrigger and Lenis in one file.
  - Prefetch it when the page is idle, and start it on the first `pointermove`, `pointerdown`, `touchstart`, `wheel`, `keydown` or `scroll`.
  - Yield to the main thread between setup groups. Call `ScrollTrigger.refresh()` once at the end.
  - The result: home mobile went from an estimated 51–60 to 99–100.
- **Reveals only hide what is still below the fold** when setup runs, so nothing on screen blinks out.
- **Parallax:**
  - Background layers move by `yPercent` within their bleed (speed × 30).
  - Other elements move by a capped pixel distance.
  - Use `gsap.matchMedia` to scale speeds to 0.6 on phones and to keep pinned strips and heavy effects for desktop.
- **Give each section type its own reveal:**
  - masked words for headings
  - a clip wipe with an image scale for photos (`ScrollTrigger.batch`)
  - a random-order scatter for prints
  - a slide for rows
  - an arch rise for closing sections
  - an SVG stroke draw for lines (use `pathLength="1"`)
- **Scroll-scrubbed text:** start at a minimum of 0.3 opacity and reach full strength by `top 38%` (lines by `center 58%`). A wider range leaves text pale where people stop to read.
- **Smooth scroll:** Lenis smooths the mouse wheel only (lerp 0.11). Touch stays native and Lenis is off under reduced motion. This is the documented exception to the starter's "keep native scroll" rule.
- **Reduced motion:** the bundle never loads, keyframe durations collapse, and every element renders complete.

## 4. Pitfalls the independent critic caught

Check these before showing anyone:

- **Faces.** Check every photo background at 1440 and 390 for cards, headings or prints sitting over faces.
  - On desktop, move the card to the other side or narrow it, and re-crop the landscape source.
  - On phones, put a photo hero on top (photo layer limited to about 76svh) with the copy card overlapping its lower edge on a solid background. A translucent card over the whole photo hid the couple.
- **Run out of client photos.** About, Fees and Contact turned into cream text walls. Put photo pairs beside long prose, add a full-bleed client-photo break between utility lists, and give Contact its own hero rather than reusing the closing section.
- **Lightbox.**
  - A percentage `max-height` inside an auto-sized grid row is ignored, so photos overflowed and the controls fell off screen. Give the image an explicit `max-height: calc(100dvh - <chrome>)`.
  - Make the backdrop solid.
  - Test the open state at both viewports.
- **Decorative lines.** Arcs crossing body text or headings on phones: move them, flip them, or hide them under 900px.
- **Scans.** White borders from scanned photos show inside arches. Crop with a CSS `scale` on the image.
- **The intro band.** It doubled in height because an absolutely positioned mid layer was missing `position: absolute`. Check section heights in the stepped screenshots.
- **Stacked tweens.** Two GSAP `from` tweens on the same element leave it invisible. Each element gets one entrance owner.

## 5. QA tooling (Ego Browser only)

- `scripts/ego-scroll-shots.sh <base> <absolute out dir> <paths> [reduced|no] [desktop,phone]` takes stepped scroll captures and reports page width and broken images. An instant jump to a scroll position catches reveals mid-animation and produces false critique findings (thin photo strips, half-drawn arcs), so step and wait.
- `scripts/ego-lab-perf.sh <url> <mobile|desktop> [runs]` gives a Lighthouse-throttled lab estimate for when Lighthouse or PSI cannot run. Label it as an estimate.
- Run axe-core injected in Ego at 390px with reduced motion on every page.
- Check parallax by comparing the computed transforms of `[data-speed]` elements at two scroll positions after the first scroll.
- Make before/after comparisons with ImageMagick (`+append` the before and after top screenshots) and keep them in `docs/qa/screens/compare/`.
- The independent critic (a different model family from the Claude builder; Codex since 9 December 2026, when Jack moved Neon to copy only) gets the live URL and the brief without the builder's reasoning. It found the lightbox bug, the covered faces and the photo-less pages, none of which the builder had marked.

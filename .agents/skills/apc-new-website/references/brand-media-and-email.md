# APC Brand, Media, and Form-Email Standard

Read this after reconciling client material and before creating visual assets, selecting stock video, or doing form-email work. Record every decision in `docs/assets/asset-manifest.md`; it is a record of provenance and readiness, never a place for credentials.

## 1. Make an asset plan before the build

For each logo, still background, and video background, record:

- intended page, section, and visitor purpose
- source: client-supplied, Codex Imagen, or Pixabay
- asset path, crop/orientation, and the light/dark overlay treatment
- owner, direct source URL where applicable, use basis or licence check, and selection date
- mobile fallback and the reviewer decision still needed

Treat an image deliberately supplied in the client’s named website intake as authorised for that website and record its use basis as `client-supplied for website`. Use it when technically and editorially suitable. Do not omit it, replace it, or label it rights-blocked solely because there is no separate written rights statement. Pause only when concrete contrary evidence exists, such as an explicit restriction, watermark or licence conflict, an unclear source outside the client intake, or a specific privacy concern. Keep client-provided and generated assets separate from reusable starter files.

## 2. Create the logo with Codex Imagen

Unless the client has supplied a final approved logo, read `~/.agents/skills/codex-imagen/SKILL.md` and use `codex-imagen` to make the logo concepts. Base the prompt on the locked brief, colour system, personality, and exclusions; request clean logo artwork rather than a merchandise mock-up.

- Generate enough distinct concepts to make a real choice, then record the chosen direction and source paths in the asset manifest.
- Keep supplied/approved client logos. Do not replace them simply because generation is available.
- Obtain the nominated reviewer's decision before treating a generated logo as final. Rebuild any exact wordmark or typographic lock-up cleanly if the generated raster cannot represent it accurately.
- Never use Pixabay content as a logo, trade mark, or brand identifier.

## 3. Visual floor (hard gate)

Check every page before sharing any review link. Use only the public main URL, with no private or review gate (Jack, 3 Dec 2026).

- **Art direction.** Plan background imagery for every page. Use strong client photos as full-bleed editorial backgrounds. Crop for each viewport, apply a scrim for measured text contrast and grade to the palette. Fill gaps with Codex Imagen backgrounds or textures. Read its skill before generating and record the prompt purpose and output path in the manifest. A page made entirely of flat colour blocks fails.
- **Motion.** Use `awwwards-animations` (GSAP ScrollTrigger or Motion, with Lenis). Layer background, motif and foreground at distinct scroll depths on the hero and at least two other sections per page. Animate only transform and opacity. Choose reveal directions and staggers section by section. Check smooth scroll on phones, real hover and press states, visible focus, and a distinctive layout and interaction for any gallery.
- **Fallbacks and media weight.** Keep imagery, content and controls usable with `prefers-reduced-motion` and JS off. Use static compositions and a solid fallback behind dense copy. Set a media weight budget, deliver responsive AVIF/WebP sizes, lazy-load below the fold, and record mobile Lighthouse results.
- **AI tells that fail.** Generic three-card grids on a blank canvas, evenly spaced same-height sections, centred-everything layouts, stock icon rows, filler headings, or one global fade-up.
- **Review.** The visual critic must mark the round FAIL if any page misses the floor. Record one independent visual critique from a different model family than the builder before anyone outside the QA loop sees the site.

## 4. Use Pixabay video backgrounds purposefully

After the brief is locked, visit the official Pixabay video catalogue for clips that fit the page story. Select and download only a specific, reviewed clip; do not bulk-download stock footage or use mirrors.

- Record the direct Pixabay asset URL, creator, file name, download date, licence page, and the check for recognisable people, trade marks, and other third-party rights in the manifest.
- Pixabay's current Content License permits use and adaptation subject to prohibited uses, but additional rights can still apply. Treat its full licence as authoritative and retain the source record. Do not use stock content as a trade mark or distribute it as a standalone asset.
- Read `~/.agents/skills/compress-video/SKILL.md` before processing. Inspect the source with `ffprobe`, then create web-ready output through that skill and record the before/after size, codec, dimensions, FPS, and poster image.
- Favour one or two high-impact video backgrounds, normally the hero or a key narrative section, rather than decorative autoplay everywhere. Ship a poster, `muted`, `playsinline`, and appropriate preload behaviour; provide a static image for `prefers-reduced-motion`, failed playback, and constrained mobile connections.
- Verify the actual rendered crop, contrast, loading behaviour, and mobile fallback. A video that looks good only on a desktop preview does not pass.

## 5. Set up mailbox and FormSubmit only behind its provider gate

When the website, domain, desired mailbox, and final form locations are known—and only after Jack approves the exact provider action—read and use `~/.agents/skills/cpanel-cloudflare-formsubmit-email-setup/SKILL.md` for the mailbox, DNS, FormSubmit wiring, activation, and end-to-end verification.

- Prepare the mailbox name, domain, form locations, and exact action for review first. Do not create a mailbox, edit DNS, or activate FormSubmit during local design work.
- Generate a fresh, high-entropy mailbox password at setup time. Never use a name-derived, predictable, or reused pattern.
- Store the mailbox password only in macOS Keychain (service `codex/apc-mailbox`, account set to the full mailbox address) and use it only for the immediate provider action. Never put it in `.env`, a repository, source code, docs, shell history, logs, or chat.
- Record only non-secret evidence: mailbox status, DNS/form verification status, webmail login URL, form routes checked, and any remaining production-origin activation step.

## 6. Make visual ambition a critic responsibility

The visual critic must inspect real desktop and mobile screenshots and scroll behaviour. Check logo legibility, background rhythm, contrast, image/video crop, poster/fallback and mobile composition.

For every visual round, record:

- the strongest signature moment and why it supports this client's identity;
- the per-page verdict and evidence for any failed visual-floor check;
- the single largest generic, flat, or underpowered part of the rendered experience;
- one high-leverage remedy across composition, hierarchy, typography, colour/background, image/video art direction, motion, or detail; and
- the desktop and mobile evidence that proves the remedy improved the page.

Do not recommend decorative noise, effects for their own sake, or a reference imitation. Keep the boldest visual moves readable, usable, and rooted in the locked brief. The technical critic must check media weight, reduced-motion behaviour, route/form flow, and that the asset manifest has a traceable source for every non-client asset. Treat a concrete external-source rights ambiguity, poor contrast, failed fallback, or missing provider approval as a blocker rather than a cosmetic note. Missing standalone rights wording for client-supplied website imagery is not such an ambiguity.

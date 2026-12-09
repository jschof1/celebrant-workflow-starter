---
name: apc-new-website
description: Build or redesign an Academy of Professional Celebrants website. Use for every new APC celebrant site and redesign, from intake or an existing repo through the visual floor, public website review, collateral, and handover.
---

# APC New Website

Run this skill from any directory. Do not require an existing client repository.

For a redesign, work in the existing repo and reconcile its brief, assets, and live routes. Apply the same visual floor and review gate.

## Hard rules for every run (Jack, 9 December 2026)

These apply whoever starts the work: Jack, an overnight or scheduled run, or an agent delegating to another. On 8 December an overnight agent built Donna Povey's site from a brief that never named this skill, past an unpassed brief gate, and it had to be rebuilt.

- **This skill is the only way to build a celebrant website.** A parent agent that delegates any celebrant website work must name this skill in the child's brief and pass these rules on. Print skills (`celebrant-collateral`, `client-print-collateral`, `celebrant-proof-pack`) never cover a website.
- **No site code before the brief gate passes.** If `docs/client-brief.md` does not record the gate as passed (with the date and evidence), or `docs/qa/quality-loop.md` says to stop, write no website code: not a draft, not a "review build", not on a temporary address. Work the gate and report what is missing.
- **Unattended runs never pass the gate and build in the same run.** An overnight, scheduled or delegated run may move the gate forward. The build starts in a later run, after the gate is recorded as passed.
- **Domain first means no stand-in address.** If the domain cannot be bought or reached in this run (for example it sits in the client's IONOS account), record that as the blocker. Do not publish the site on a workers.dev or pages.dev address in its place.
- **Who does what:** Claude (Opus) designs and builds the website (it is the Builder and the Lead Agent). Gemini 4 Neon (Antigravity) writes all the copy: it places the client's verbatim copy, proofreads it and fixes typos and grammar, and writes headings, meta descriptions, alt text and any safe framing lines. It hands the copy to the Builder as a file in `docs/` and does not edit site code. Codex is the independent visual critic. Neon and Codex never design or build the site.
- **No stripped-down copy of another client's site.** Past sites are references for patterns (see below), not a codebase to cut down for a new client.

## Start a project from nothing

**#1 priority — buy and set up the domain first (Jack, 4 December 2026):** Whenever making a site for a celebrant, buying and setting up their domain is always the #1 priority and the very first thing to do. We always set up the domain for them — check availability immediately and arrange purchase/setup first, never leave it to the end or ask whether they want us to set it up.

**Supplied testimonial names (Jack, 4 December 2026):** Never ask permission to name people in testimonials if their names are already given in the client's supplied docs — use their names directly.

Require a client or brand name and an intake location (a local folder, supplied files, or a clearly identified source). If the intake is incomplete, create the project and canonical document set, record what is missing, and stop at the brief gate. Do not invent client facts, prices, testimonials, third-party imagery rights, contact details, or domain state. Treat imagery deliberately supplied in the client’s named website intake as usable for that website unless a specific restriction, source conflict, or privacy concern is evident; never exclude it only because a separate written rights statement is absent.

Create the project with the deterministic bootstrap script:

```bash
node ~/.agents/skills/apc-new-website/scripts/bootstrap-apc-project.mjs \
  --name "Client or celebrant name" \
  --intake "/absolute/path/to/intake" \
  --destination "$HOME/Documents/GitHub" # use "$HOME/GitHub" on Mac mini
```

The script makes a clean `celebrant-<slug>` repository from the generic workflow starter, copies intake material, creates the core docs, an asset manifest, and a quality-loop record, and initialises local Git. It never copies a previous client site, credentials, provider state, or deployment configuration.

Use past celebrant sites as inspectable references for quality, reusable patterns, and lessons. They are not a prerequisite or a source to clone wholesale. Copy an isolated implementation pattern only after checking that it contains no client facts, assets, tracking, provider values, or approvals.

## Read after bootstrap

In the new project, read:

1. `AGENTS.md`
2. `docs/celebrant-website-guidelines.md`
3. `docs/workflow-overview.md`
4. `docs/intake-guide.md`
5. `docs/client-brief.md`, `docs/reference-analysis.md`, `docs/design-system.md`, `docs/master-prompt.md`, `docs/build-prompt.md`, and `docs/brochure-plan.md`
6. `docs/assets/asset-manifest.md` and `docs/qa/quality-loop.md`
7. [The brand, media, and form-email standard](references/brand-media-and-email.md) before selecting or generating logo, background, video, or form-email work
8. [The layered site playbook](references/layered-site-playbook.md) before designing or building pages

The cross-repository operating rules are in:

`~/Documents/GitHub/project-hub/docs/workflows/apc-new-website-runbook.md` (or `~/GitHub/project-hub/...` on Mac mini)

## Delivery sequence

0. **Buy and set up the domain first (#1 priority, Jack, 4 December 2026):** Check availability of the celebrant's target domain and buy/set it up first — we always set up the domain for them.
1. Reconcile raw intake into the canonical docs and record conflicts or missing information in `intake/working-notes/`. Use testimonial names already supplied in the client's docs directly without asking permission.
2. Stop at the brief quality gate until copy, pages, services, fees, assets, design direction, domain, reviewer, and collateral inputs are sufficiently complete.
3. Create the logo, still-background, video-background, and form-email plan in `docs/assets/asset-manifest.md`. Apply the brand, media, and email standard before implementation.
4. Build locally from the locked docs using the specialist skill stack.
5. Run the bounded quality loop below against the real rendered website.
6. Pass the visual floor before sharing the public main URL. Stop for website approval/lock before collateral.
7. Generate brochure and card work from the approved website state, then run print QA.
8. Prepare sign-off and handover evidence. Use the cPanel + Cloudflare + FormSubmit skill only after the exact provider action is approved; reread the provider afterwards.

## Visual floor (hard gate)

Apply to every page of an APC build or redesign.

- **Background imagery.** Use strong client photos as full-bleed editorial backgrounds. Crop, scrim and grade to the palette. Fill gaps with Codex Imagen backgrounds or textures. A page made entirely of flat colour blocks fails.
- **Layered parallax.** Use `awwwards-animations` (GSAP ScrollTrigger or Motion, with Lenis). Give the hero and at least two other sections per page distinct background, motif and foreground depths. Animate only compositor-friendly properties (transform and opacity) and verify smooth scrolling on phones.
- **Section choreography.** Choose the reveal direction and stagger for each section. Build real hover and press states and give any gallery a distinctive layout and interaction.
- **Fallbacks and weight.** Test `prefers-reduced-motion` and no-JS fallbacks for all effects. Keep content and controls visible and usable. Set and check a media weight budget with mobile Lighthouse. Use responsive AVIF/WebP sizes and lazy-load below the fold.
- **AI tells that fail.** Generic three-card grids on a blank canvas, evenly spaced same-height sections, centred-everything layouts, stock icon rows, filler headings, or one global fade-up.
- **How.** Follow [the layered site playbook](references/layered-site-playbook.md). It covers the scene system, the background pipeline, CSS hero entrance plus deferred motion (mobile performance about 99), the pitfalls the critic caught, and the Ego Browser QA scripts in `scripts/`. Reference build: `jschof1/celebrant-liz-ward`.
- **Review.** The visual critic must mark a round FAIL if any page misses the floor. Record one independent visual critique from a different model family than the builder before showing the site to anyone outside the QA loop. Share review links only on the public main URL, with no private or review gate (Jack, 3 Dec 2026).

## Bounded quality loop

Use the Gauntlet principle, adapted for a real client website: a builder must not grade its own work, critics inspect the actual artifact, and every round fixes the largest evidenced gap. The loop is a quality process, not permission for endless or unsafe autonomy.

Set these fields in `docs/qa/quality-loop.md` before the first build round:

- **Objective:** a local review candidate that accurately represents the locked brief, feels visually distinctive rather than merely clean, and reaches the deliberate, clear, polished reference bar.
- **Metrics:** canonical docs and asset manifest complete; route/form/interaction checks; mobile and desktop screenshots; logo/background/video and APC/copy/image checks; accessibility and performance checks; fresh visual comparison against approved references; and a clear account of the strongest signature moment and the largest remaining generic or flat visual gap.
- **Boundaries:** local edits and tests only; no invented client facts or third-party media rights; client-supplied website imagery remains in scope without a separate written rights sentence unless concrete contrary evidence exists; no deploy/DNS/email/Drive upload/publication/messages; a default maximum of three improvement rounds unless the user changes the budget; stop on a missing decision, a repeated blocker, or diminishing evidence of improvement.

Use sub-agents only where their work is independent. Keep one lead agent responsible for integration and avoid parallel edits to the same files.

| Role | Scope | Evidence required |
|---|---|---|
| Intake verifier | Facts, copy, assets, and conflicts | Source-to-doc traceability and missing-input list |
| Builder | One coherent implementation slice | Code diff and local render |
| Visual critic | Rendered pages against the visual floor, brief and approved references | PASS or FAIL per page, independent model family, viewport and scroll evidence, strongest moment and concrete remedy |
| Technical critic | Routes, forms, accessibility, SEO, performance | Commands, results, failures, and affected routes |
| Integration critic | Whole site after local fixes | Cross-page consistency, regressions, and final blockers |

Give critics the locked docs, references, and rendered artifact without the builder's self-justification. Critics do not edit implementation files. Each round records the evidence, one highest-impact fix, outcome, failed approaches, and next action in `docs/qa/quality-loop.md`.

Treat visual ambition as a required review dimension, not a finishing flourish. A visually clean page does not pass by default: the critic must identify whether it contains distinctive, client-appropriate signature moments and direct the next round toward composition, hierarchy, typography, art direction, background, imagery, motion, or detail—whichever most increases the real rendered experience. Do not add effects only to look busy or sacrifice readability, conversion, accessibility, or the client's identity.

Do not claim equivalence to another celebrant site merely because it shares a mood. Compare the real deliverable on composition, hierarchy, clarity, mobile behaviour, accessibility, conversion path, and performance while keeping the new client's identity distinct.

## Brand, media, and form-email standard

Use [the brand, media, and form-email standard](references/brand-media-and-email.md) for the mandatory visual and asset checks. It also covers Pixabay provenance, video compression, and the separate provider approval for mailbox and forms work.

## Specialist skill stack

- Intake/docs: `~/.agents/skills/celebrant-workflow/SKILL.md`
- Website design: `~/.agents/skills/frontend-design/SKILL.md`
- Motion: `~/.agents/skills/awwwards-animations/SKILL.md`
- Logo and generated backgrounds: `~/.agents/skills/codex-imagen/SKILL.md`
- Stock-video optimisation: `~/.agents/skills/compress-video/SKILL.md`
- Browser & visual QA (Ego Browser only): `~/.agents/skills/ego-browser/SKILL.md` and `~/.agents/skills/qa-reviewer/SKILL.md`
- SEO: `~/.agents/skills/seo/SKILL.md` and `~/.agents/skills/schema-markup/SKILL.md`
- Collateral (cards + brochure + print preflight): `~/.agents/skills/celebrant-proof-pack/SKILL.md`
- Provider handover (Cloudflare): `~/.agents/skills/cloudflare-deploy/SKILL.md` (`celebrant-cloudflare` is legacy compatibility only)
- Form email and mailbox: `~/.agents/skills/cpanel-cloudflare-formsubmit-email-setup/SKILL.md`
- Drive proof archive: `~/.agents/skills/apc-drive-pdf-upload-archive/SKILL.md`

## Communicating updates to Libby (APC)

Build and QA runs return verified facts, the public main URL, artifact paths, and blockers to the route coordinator rather than writing standalone "Hey Libby!" messages or leaving unsent Gmail drafts. Always run Work OS CLI commands from `~/.local/share/work-os-runtime/current` (canonical VPS task store `:3034`), never an unbound checkout.

Before drafting any message to Libby Veitch, follow the mandatory checklist in `work-os/docs/apc-libby-routing.md` (and `work-os-reply-operator`):

1. Read BOTH personal WhatsApp chats live (`whatsapp:personal:89559345938599@lid` original and `whatsapp:personal:257101205098533@lid` delivery; exclude personal `194656675561719@lid`; bridges cap at 100 messages so check `context show` and Gmail for older history), plus Libby's recent emails, Jack's Gmail Sent + Drafts, and Work OS `approvals --limit 20`.
2. Check Jack's last message, Libby's last message, and the time gap. If Jack messaged in that chat under ~3 hours ago and she has not replied, carry on naturally with NO greeting (never "Hey Libby!" mid-thread).
3. Reply on the exact channel and chat where Libby asked (normally WhatsApp; email only when she asked by email or for long files). Never leave stale or unsent Gmail drafts for rejected or superseded builds.
4. Check intake docs and sent history before asking questions (e.g. check availability of the intake's named domain and report if taken instead of re-asking). If Libby is re-asking, give the actual answer directly instead of pointing back to an old message or guide.
5. One coordinator per route sequences short, separate lower-case per-client messages (about a minute apart when sending more than one), with no repeated greetings and no em dashes.
6. Keep it conversational (Jack, 4 December 2026): no bullet points, no design rationale (palettes, parallax, how images were made). Say the site is ready with the link, then put each thing still needed from the client in its own short message. If it runs to a lot of messages, consider email instead. The completion notice's client draft follows the same shape.

## Completion standard

Report completion only when the canonical docs and asset manifest, implementation checks, rendered QA evidence, approved website state, collateral proofs, final sign-off, and provider rereads are reviewable. A local build or critic pass alone is never deployment or handover proof.

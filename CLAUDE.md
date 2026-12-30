# CLAUDE.md — The Atlas (Interactive Explainer)

Agent-facing entry doc. Public pitch + run/test/build commands live in [README.md](README.md); per-PR release log in [CHANGELOG.md](CHANGELOG.md). The design handoff that specified this build is not committed (see over-reveal filter below).

## What this repo is

**The Atlas** — a nautical-chart-themed, single-page scrolling explainer of LLM internals. A language model is treated as territory to be surveyed: every concept is a numbered chart plate across three volumes — **Volume I · Foundations** (I Boundaries of Memory / context window, II Standing Orders / layers of instruction, III Bearings from Afar / retrieval and agentic search, IV The Inference Passage / one lap per token, thinking and effort + IV·Detail The Passage Sounded / live decode controls), **Volume II · Agents** (V The Self-Directed Survey / the agent loop and its harness, VI The Scouting Party / subagents and teams, VII The Circuit / long-running loops across sessions) and **Volume III · Workflows** (VIII The Five Crossings / the five workflow patterns, one job drawn five ways, IX The Harbor / one tool call over MCP, before and after its July 2026 release, with A2A beside it, X The Chandlery / five add-ons, when each one loads, and four of them packed as a plugin, XI The Fleet / a script that runs many agents, a second group that checks them, and who holds the plan, XII The Ship's Log / one real change to this site, from brief to release) — followed by a **Gazetteer** (a glossary with search and five groups) and a **Colophon** (about). **Home** charts all of it as three coasts, with three suggested routes a reader can pick. One scrolling page, hash slugs `#/{id}` per section, no router. Dark only — dark IS the design.

## Stack (lock these in your mental model)

| Layer | Choice | Notes |
|---|---|---|
| Build | Vite 8 | `npm run dev` → `localhost:5173` |
| UI | React 19 | Function components only |
| Types | TypeScript 7 **strict** | `tsc` is 7. ESLint's plugins still need the version 6 API, so `package.json` installs 6 under the name `typescript` and 7 as `@typescript/native`; once typescript-eslint takes 7 directly, go back to one. `exactOptionalPropertyTypes` on; `noUncheckedIndexedAccess` NOT enabled — narrow indexed access by convention; no `any` in app code |
| Styles | Tailwind v4 with `@theme` tokens | Atlas tokens in `src/index.css`; canonical theme classes first, arbitrary-value utilities for one-off geometry |
| Motion | `motion/mini` (entrances) + Web Animations API (ambient loops) | **No GSAP, no Three.js, no anime.js.** `motion/mini` runs on the browser's own animations; the full `animate()` is nine times the size |
| Fonts | Self-hosted Fraunces · Hanken Grotesk · Spline Sans Mono | Latin variable woff2 in `public/fonts/`; no third-party font requests |
| Analytics | PostHog (`posthog-js`, slim build) | Cookieless; loads after the page has rendered, and only when `VITE_POSTHOG_PROJECT_TOKEN` is set |
| Unit + a11y-unit | Vitest + jsdom + `vitest-axe` | `npm test`, `npm run a11y` |
| E2E + a11y-e2e | Playwright + `@axe-core/playwright` | `npm run e2e`, `npm run a11y:e2e` |
| Hosting | Cloudflare Pages | Auto-deploys from `main`; PR previews |
| Node | 24 | See `.nvmrc`; Cloudflare Pages builds with the same version |

## Commands

| Command | What it does | When to run |
|---|---|---|
| `npm run dev` | Vite dev server | Local feature work |
| `npm run build` | Typecheck + production build to `dist/` | Before any release-readiness claim |
| `npm run preview` | Serve built `dist/` | Smoke-check the actual prod artifact |
| `npm run typecheck` | `tsc --noEmit` (app, tests and e2e, then the node configs) | Before commit |
| `npm run lint` | ESLint — zero errors, zero warnings | Before commit |
| `npm run format` | Prettier write across `src/`, `tests/`, `e2e/` | Before commit |
| `npm test` | Vitest unit + a11y-unit | After any component change |
| `npm run e2e` | Playwright full suite (Chromium) | Before merging anything touching plates, nav, or motion |
| `npm run a11y` | vitest-axe per plate + app shell | After any landmark/label change |
| `npm run a11y:e2e` | Playwright + axe across every section, phone and desktop, contrast included | Before claiming the audit still passes |

## Architecture in 60 seconds

- **`src/plates/plates.config.ts` is the single source of truth.** It declares the canonical section ids (`home`, the numbered plates from `plate-i`, `plate-iv-detail`, `gazetteer`, `about`), rail labels/groups, header-nav mapping, volume-divider placement, and `EXTENT`, the numerals Home and the Gazetteer print for how far the atlas runs. The tests count sections from it too. Section ids double as hash slugs (`#/{id}`).
- **Sheets are fluid. There is no canvas and no zoom.** `<PlateSheet>` fills its column, grows with its text, and is the size container, so plates restack by the *sheet's* width: unprefixed = phone, `@2xl:` tablet, `@3xl:` laptop beside the rail, `@5xl:` desktop. A 1280px window only just reaches `@5xl:`, so a wide drawing can wait for `@6xl:` (Plate IX). Home is drawn as one map from `@chart:` (960px) up. Viewport breakpoints are for the shell only: at `rail:` (1100px) the station rail replaces the header menu, and `sm:` shows the primary nav.
- **Every plate goes three layers deep:** a one-line idea (the lede), the drawing, and a `<Sounding>` ("Read the sounding"): worked example, trade-off, which figures are real, sources. Sources and the date a plate was last checked live in `src/plates/sources.data.ts`, never in the plate.
- **No routing library.** Scroll-spy = the *last section whose top passed the viewport midpoint* (rAF-throttled scroll listener, not IntersectionObserver); `useHashSync` mirrors the active section to the URL via `replaceState`; keyboard pages with ←/k and →/j; `scrollToScene` scrolls a section into view (its CSS `scroll-mt` clears the header) and moves focus to it.
- **Top-level dirs:**
  - `app/` — nav context, the suggested route a reader has picked (`AtlasCourse`), and cross-cutting hooks (hash-sync, scroll-spy, keyboard)
  - `components/` — shell + frame primitives (PlateSheet/TitleRow/Lede/Caption/Panel/Footer, AtlasHeader with its station menu, StationRail, RouteLink, AtlasSection, VolumeDivider, and `NextStop`, the way on under each plate of a picked route), `RouteDiagram` and its pure geometry `plotRoutes.ts`, `controls.tsx` (ControlStrip, Dial, ChipGroup, Gist, SearchField), `Sounding` and `ScaleBars`
  - `plates/` — one screen component per section + `plates.config.ts` + `sources.data.ts` + pure math (`nextToken.ts`, `contextWindow.ts`, `homeChart.ts`) + `courses.ts` (the suggested routes) + `gazetteer.data.ts`
  - `motion/` — `useAtlasEntrance` (entrance + ambient grammar)
  - `analytics/` — `track.ts` (events and clicks), `loadPostHog.ts` (the PostHog settings, in a chunk of its own), event taxonomy, scene-reach hook

## Conventions that bite if you ignore them

- **Controls are native inputs.** Use `<Dial>` and `<ChipGroup>` from `components/controls.tsx`. They are range and radio inputs, so arrow keys work them and never page the atlas, and chips carry their analytics event. An on/off switch is a native checkbox with `role="switch"`, inside a label that takes the tap (Plate X).
- **Theme tokens first, never raw hex in TSX.** Colors come from the `@theme` tokens (`text-gold`, `text-blue`, `bg-sheet`, `bg-panel/40`, the `text-ink-*` ramp; hairlines are `border-ink-nav/18` etc). Exceptions: SVG stroke/fill attributes and gradient strings transcribed from the design reference (comment them).
- **Type floors.** No text below 12px (`text-label`), no sentence below 15px (`text-note`), at any width. `ink-dim` is for strokes and markers only; as text it fails 4.5:1.
- **Draw routes with `<RouteDiagram>`.** Lay the stations out in CSS, mark each `data-station="id"`, and pass the from → to list; it measures them and draws the routes, again on every resize. Stations need an opaque fill (`bg-card`) because routes run behind them. A route past its neighbours loops back over a row or up the left of a stack: leave it `LOOP` (22px) of room. In a stack, a station 24px wider than the ones its routes must pass sends them down its side margins instead (Plate VI on a phone). Never hand-place route coordinates around content that can wrap. A drawing that scales as one piece (Home, Plate III) pins its HTML labels in percentages, so they keep their size.
- **On Home, names stay on land and routes stay at sea.** The ports in `homeChart.ts` are points on the coast, so moving one moves its shore. If a test says a leg runs aground or passes too close to a port, give it a swing. Suggested routes are five plates each, in the atlas's order, and between them they call at every plate.
- **A step the reader takes can light its route.** `trail` keeps the last legs lit, and `stationLook` the station they lead to (Plate V's run log); a new `lap` count sends one light round every route and leaves nothing behind (Plate VII's dial). A route's `beats` say when the light runs along it, so lanes can go together and a leg can be walked twice (Plate VIII). 320ms a leg, from CSS, off under reduced motion.
- **A road not taken is still drawn.** `kind: 'idle'` draws a route dim and still, and the light skips it (Plate VIII's routing).
- **Drawings that swap share one grid cell**, the unpicked ones `invisible`, so picking never moves the page. `<Swap>` does this for text and small blocks, and `<Gist>` for the sentence that says what a pick means, which screen readers hear change. Inside a swap, use `[visibility:inherit]`: a child's own `visible` would show through. A readout that changes gets a set width, or the text beside it wraps again. Give the plate a walk in `e2e/drawings.ts`, which takes the browser tests through each drawing and fails if the plate changes height: a check that looks once sees only the first.
- **Three loops, three words.** A *token* is one lap of Plate IV, a *turn* one lap of Plate V, a *session* one lap of Plate VII. Don't swap them.
- **`e2e/responsive.spec.ts` guards all of that** at ten window widths, some of them just past a step in the layout, where there is least room: small text, text that leaves its panel, labels that collide, routes that miss their station, and stations squeezed too close for a route.
- **A shape that stretches with its box is CSS, not SVG.** The entrance dash-draws every SVG path and line, so ships, land and breakwaters are borders and gradients (`bow-right`, `bow-left`, `bow-down` and `waterlines` in `src/index.css`), at `-z-20`, under the routes.
- **Every glossary term says where to go next.** An entry in `gazetteer.data.ts` has a `plate`, or a `source` from `GLOSSARY_SOURCES` until a plate draws it. A new plate takes its terms over: swap `source` for `plate`, and drop the source once no term uses it.
- **Adding a plate:** list it in `plates.config.ts` (its `railLabel` has room for 15 characters) and move `EXTENT` on, map it in `App.tsx`, give it a port on Home (`homeChart.ts` and `HomePlate.tsx`), a suggested route that calls there and a row in the Colophon, a `PLATE_RECORDS` entry in `sources.data.ts`, its glossary terms, and a row in the README table. The unit tests fail until the first five agree.
- **Per-section unique landmark labels.** `<AtlasSection>` gives every section a unique `aria-label`; duplicates fail the vitest-axe landmark-unique rule.
- **Motion grammar is fixed.** Entrance per section (once, as its top clears the bottom 15% of the screen): sheet 620ms rise, SVG dash-draw 760ms/40ms stagger, circle pop 520ms/26ms stagger. Ambient loops: gold dashed routes flow at ~14px/s (WAAPI), hollow halo circles pulse 2.4s, both only while their section is on screen. ALL of it is skipped under `prefers-reduced-motion` — content fully visible statically. A sounding unrolls in 320ms. Don't add scroll-tied animation, and let the reader start anything else that moves.
- **Analytics hard ceiling: ≤15 named events.** Currently 7 (see `src/analytics/events.ts`). `scene-reached` fires from `useTrackSceneReach` (once per section per session); all click events use `data-track` attributes (`data-track-mode="high"` sends `mode: high`), which one listener in `track.ts` reads, not JS calls. PostHog's own page view, autocapture, heatmap and web vitals events come on top.
- **Analytics stays cookieless.** `cookieless_mode: 'always'` keeps nothing in the browser, so no banner is needed. Session recordings can't work in this mode, and visitor counts restart each day. Changing it means adding a consent banner first.
- **Keyboard nav must not eat form controls.** ←/k →/j paging ignores INPUT/TEXTAREA/SELECT — the Plate IV·Detail sliders depend on this.

## Honesty discipline (primary success criterion)

**Every number on this site is illustrative unless the plate's sounding says where it was published.** Token counts, similarity scores, attention weights, embedding bars, the candidate logits behind the Plate IV·Detail controls (`"A" 3.0 · "The" 2.3 · "In" 1.4 · "Each" 0.9 · "Tokens" 0.7 · "Think" 0.2`) — all of them are fixed design-reference values, not measurements of any real model. Rules:

- A published figure or a claim about a real product needs a source in `sources.data.ts`, read from the primary page and not from memory. The sounding's FIGURES note says which figures are published and which are made up. When you re-check a plate, move its `reviewed` date.
- Name the general idea first, then the Claude Code version as the example.
- Keep the `// illustrative — design-reference values, not measured` comments next to hardcoded data. Add the same comment to any new illustrative data.
- The decode math (`src/plates/nextToken.ts`) is real math over illustrative inputs: exact softmax with temperature clamped to ≥0.05, descending sort, `cum < topP` nucleus rule, greedy ⇒ rank 1, and `drawToken` samples from the renormalized nucleus. Change it only with unit tests proving the distribution.
- Plate XII has nothing made up. Its facts are the public record of pull request 25, and its sizes were measured on builds from just before and after it (the exact times are in the plate's header comment). Check any edit against that record, and keep the owner's own messages out of it.
- Do not add copy implying any value was measured from a real model. A technical reader must not be able to catch the site in a misleading claim.

## What NOT to commit (over-reveal filter)

- **The design handoff package** (`design_handoff_atlas_website/`, root-level prototype files). It stays untracked; reference it as "the design handoff (kept in maintainer notes)".
- **Internal planning artifacts.** No `.claude/plans/*` paths, no operator notes.
- **Absolute paths under `/Users/...`** — use repo-relative paths in docs and code.
- **Vendor account UUIDs.** `.env.example` names the PostHog project token and leaves it empty; its value is set in Cloudflare Pages.

## Where to go next

- Public pitch + commands: [README.md](README.md)
- Per-PR / per-milestone release log: [CHANGELOG.md](CHANGELOG.md)
- Historical docs from the previous product ("Inside an LLM": PRD, a11y audits, Tailwind migration notes) live under `docs/` — they describe the pre-Atlas site and are kept for provenance, not as current guidance.

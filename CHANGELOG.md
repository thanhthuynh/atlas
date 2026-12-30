# Changelog

All notable changes are documented per merged PR. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions use date-tagged milestones rather than semver since this project ships as a single deployed site rather than a published package.

PR numbers are canonical.

---

## [2026-12-30] — Analytics move to PostHog

- **Changed** analytics moves from Umami to PostHog, still without cookies or anything else kept in the browser. The seven named events keep their names and details. PostHog adds page views, clicks, heatmaps and page speed, and can run experiments.
- **Changed** the code loads after the page has rendered, in a file of its own (89 KB compressed), and events from before then are sent with their own time. If it is blocked, the site works as before.
- **Changed** click events are marked with `data-track` attributes, which don't name a vendor.
- **Changed** the build reads `VITE_POSTHOG_PROJECT_TOKEN` in place of `VITE_UMAMI_WEBSITE_ID`. Without it, nothing loads and nothing is sent.

## [2026-12-30] — Revamp phase 5, part 4: every plate answers the reader

- **Added** to Plate II: pick one of four moments in a session and read what the model has in front of it then. The chart of when each layer loads points to the same moment.
- **Added** to Plate III: a slider that fetches from one to five of the nearest documents, and says what each one is worth. One misses the answer, and the fourth can mislead. On the second route, the reader can go back to any step of the search and see what it had brought in by then. Both routes now answer the same question.
- **Added** to Plate VI: a switch that has the lead do the reading in place of its three scouts. Its window goes from 2% full to 58%, and the light walks the trails one after another.
- **Changed** two things the plates each had a copy of are now shared: `Gist`, the sentence beside a control, and `stationLook`, how a station looks when it is lit.
- **Fixed** a slider's focus ring no longer runs through its label on a phone.
- **Tests** the three controls are worked by keyboard, by touch and with reduced motion, and the layout and axe checks look at every drawing they lead to.

## [2026-12-30] — Revamp phase 5, part 3: lines that draw themselves

- **Fixed** the routes on every plate now draw themselves as the plate arrives, the way they were designed to, dotted ones in dots. Until now each one stayed hidden and appeared all at once.
- **Fixed** the loops that keep routes flowing now rest while their plate is off the screen. Until now a page read to the end kept every one of them running.
- **Changed** Motion moves from 12 to 15, and to its small version, `motion/mini`. Every first visit downloads 18 KB less.
- **Changed** an entrance now leaves no inline styles behind, so a line or circle that changes later isn't held to its old look.
- **Tests** every line of a plate is held at two moments as it draws itself, the loops stop and start with their plate, and with reduced motion nothing on the page moves.

## [2026-12-30] — Revamp phase 5, part 2: the toolchain

- **Changed** the build moves to Vite 8, the unit tests to Vitest 5, the linter to ESLint 10 and the type checker to TypeScript 7. Node 20 stopped getting fixes this spring, so the project now builds on Node 24. Every section renders the same as before at four widths.
- **Changed** two lint plugins that never moved to ESLint 10 give way to maintained ones: `eslint-plugin-jsx-a11y-x`, with the same 31 accessibility rules, and `@eslint-react`. `npm run lint` now fails on a warning, and `npm run typecheck` covers the browser tests too.
- **Fixed** nine security advisories, two of them critical, all in development tools. `npm audit` is clean.

## [2026-12-30] — Revamp phase 5, part 1: the home chart

- **Changed** Home is redrawn as one chart of all three volumes. Each volume is a stretch of coast and each plate a port on it, and a dotted voyage joins them in reading order. Below 960px it becomes three strips of the same coast, side by side on a tablet and one after another on a phone.
- **Added** three suggested routes, five plates each: New to AI, Building agents and Working with Claude Code. Picking one lights its legs and numbers its stops on the chart, marks them on the station rail, and puts a link to the next stop under each plate on it. Between them the routes call at every plate.
- **Changed** the sharing image and the page's description now cover all three volumes.
- **Tests** every route keeps off the land and clear of the ports it doesn't call at, every name stays on land at five widths, and a route can be picked by keyboard and followed from its first stop back to the chart, on a desktop and on a phone.
- **Fixed** four browser tests that counted running animations now read what is set to move, so a slow machine can't fail them.

## [2026-12-30] — Revamp phase 4, part 5: The Ship's Log

- **Added** Plate XII, *The Ship's Log*, which closes Volume III. It follows one real change to this site, the phone repair in PR #25, through seven stops: brief, plan, build, test, review, approve and release. The stops run down three lanes, by who had a hand in each: a person, an agent, or plain code. Two phones drawn to scale show the branch and the live site at the picked stop, and a page of the log says what the agent knew there, what it could use, what a person decided and why the stop exists.
- **Added** below it: the same seven stops for any project, each with how Claude Code does it and the plate that explains more.
- **Added** its sounding: the one wrong width behind the bug, measured before and after, what the repair made worse, when seven stops are too many, and twelve sources. Four new terms in the Gazetteer: Plan mode, Pull request, Spec-driven development and Worktree.
- **Changed** the Volume III band on Home to three columns on a desktop. `<Swap>` now holds text and blocks that change with a pick, for Plates XI and XII.
- **Tests** the log is worked by keyboard, by touch and with reduced motion, and what the two phones show is checked at every stop.

## [2026-12-30] — Revamp phase 4, part 4: The Fleet

- **Added** Plate XI, *The Fleet*. One question goes to 48 pages of an app. The model writes a script, the script sends an agent to each page, sends more to try to prove each finding wrong, and hands back one report. A control picks how many check each finding: none, one or three. The drawing then shows which findings are struck out, what gets through, and what the run costs beside what reaches the model's window.
- **Added** below it: three things one long run gets wrong and what a script does about each, and who holds the plan in four ways of working: subagents, a skill, an agent team and a script.
- **Added** its sounding: how Bun moved a million lines from Zig to Rust in eleven days and what still got through, when a script is the wrong tool, and seven sources. Dynamic workflow in the Gazetteer now points at the plate, with two new terms beside it: Fan-out and Orchestration.
- **Changed** the Volume III band on Home into even columns.
- **Tests** the control is worked by keyboard, by touch and with reduced motion, and the station rail must have room for every name.

## [2026-12-30] — Revamp phase 4, part 3: The Chandlery

- **Added** Plate X, *The Chandlery*. One session makes five stops, and at each one a different add-on goes to work: a project file, an MCP server, a subagent, a hook and a skill. A gauge under them shows what each stop puts in the context window. Every add-on has a switch, and turning it off shows the session without it: with no subagent, the search happens in the main window and the total more than triples.
- **Added** below the gauge: four of the five packed into one plugin, from a project to a marketplace to the next project, and why the project file stays behind. Under that, what a plugin costs while it is on, why to read one before installing it, and the open Agent Plugins format beside the one Claude Code uses.
- **Added** its sounding: what five MCP servers cost before anyone asks for anything, when a skill beats a subagent, and twelve sources. Skill, Hook, Plugin, Marketplace and Tool search in the Gazetteer now point at the plate.
- **Tests** each swapping plate has a walk of its own in `e2e/drawings.ts`, so axe checks them side by side. The switches are worked by keyboard, by touch and with reduced motion.

## [2026-12-29] — Revamp phase 4, part 2: The Harbor

- **Added** Plate IX, *The Harbor*. One tool call leaves an app, goes in at a gateway, reaches one of three copies of an MCP server, and comes home. A switch redraws the trip for the release of November 2025 and for the one of July 2026, which took sessions out, and six steps light each leg of it. Beside the steps: what the call carries, what the server has to remember, and the three papers that moved from one to the other.
- **Added** below the chart: why the protocol changed, what to do when a server must remember, why results need care, how Claude Code connects, and MCP next to A2A, a tool on shore next to another agent's ship.
- **Added** its sounding: a server that has a question in the middle of a call, when a plain command beats a server, and ten sources. MCP and A2A in the Gazetteer now point at the plate.
- **Changed** the Volume III band on Home, which now has room for more stations.
- **Tests** the layout and axe checks look at the harbor in both releases, at every step. The switch and the steps are worked by keyboard, by touch and with reduced motion.

## [2026-12-29] — Revamp phase 4, part 1: Volume III opens with The Five Crossings

- **Added** Volume III · Workflows and its first plate, *The Five Crossings*. One job, a harbor guide going from English into French, is drawn as each of the five workflow patterns: prompt chaining, routing, parallelization, orchestrator-workers and evaluator-optimizer. Picking a pattern swaps the drawing, sends a light over it in the order the calls run, and says when it fits, what to watch for and where Claude Code uses it.
- **Added** its sounding: a check between two calls that catches a dropped figure, what extra calls have to buy, and six sources.
- **Added** to `RouteDiagram`: `idle` routes, drawn dim and still for a road not taken, and `beats`, which say when a lap's light runs along a route. Parallel lanes light together, and a review loop is walked twice.
- **Added** Volume III to the station rail, the menu, the home map (a band under the chart), the Colophon and the Gazetteer, where the five patterns now point at the plate.
- **Changed** where the counts come from: Home and the Gazetteer read `EXTENT` in `plates.config.ts`, and the tests count sections from `SECTION_IDS`.
- **Fixed** layouts that ran out of room between the widths the checks used: Plate IV's effort panel in windows from 800 to 1250px, two labels at the edge of the home map near 720px, and Plate VII's "CHECK IT", which broke over two lines at 1280px.
- **Tests** the layout check now runs at ten window widths, four of them just past a step in the layout. It picks every crossing, holds text inside its station's box, and fails when two stations stand too close for the route between them or when picking a crossing changes the plate's height. axe runs on each crossing, and the picker is worked by keyboard, by touch and with reduced motion.

## [2026-12-29] — Revamp phase 3, part 3: the Gazetteer

- **Changed** the glossary from 17 terms to 49, in five groups: model, context, agents, extensions and workflows. Every definition is rewritten in plain words. New ones cover thinking, effort, prompt caching, compaction, harnesses, permission modes, MCP, A2A, skills, hooks, plugins, the five workflow patterns and more.
- **Added** search and a group filter. Search looks at terms and definitions and forgives endings, so "hooks" finds Hook and "cache" finds Prompt caching. When nothing matches, one button brings the terms back.
- **Added** links out for terms no plate draws yet, each to the page that explains it and labelled with who wrote it. Those pages are in `GLOSSARY_SOURCES`, and the glossary has its own review date.
- **Changed** temperature, top-p, sampling and logits to point at Plate IV·Detail, where the reader can turn them. "Iteration" is now "Turn", the word the plates use.
- **Added** `SearchField` to the shared controls. Chips with long labels go two to a row on a phone.
- **Tests** the search and filter are worked by keyboard and by touch, and an empty search must hold its place on a tall screen.

## [2026-12-29] — Revamp phase 3, part 2: Volume II, explained and sourced

- **Changed** Plate V: the model now sits on top of its harness (permissions, tools, checks, context), and a run log steps through one job, lighting where each step happens. Below it, what each part of the harness is for.
- **Changed** Plate VI: scouts show how much each one read against how little it returned. New under the drawing: what a party costs next to a chat, when to send scouts and when to stay together, and who holds the plan for subagents and for an agent team.
- **Changed** Plate VII, which repeated Plate V's loop. It now charts the loop around that one, for work that outlasts a context window: a dial picks one of five sessions, each starting from the notes the last one left on disk. Below it, what starts a lap, what stops the loop, and how tokens, turns and sessions nest.
- **Added** "Read the sounding", sources and a review date to all three, so every plate in both volumes now has them.
- **Added** to `RouteDiagram`: `trail` lights the legs a reader has just stepped along, and `lap` sends one light round the whole route. Both are still under reduced motion. A route now runs straight where a long side faces a shorter one.
- **Fixed** Plate VII's arrowheads, which were hidden behind its station circles.
- **Changed** two glossary entries to match: "Iteration" points to Plate V, and "Loop" is any cycle of work that repeats until a stop condition is met.
- **Tests** `e2e/soundings.spec.ts` now also works Plate V's run log and Plate VII's dial by keyboard and by touch.

## [2026-12-29] — Revamp phase 3, part 1: Volume I, explained and sourced

- **Added** "Read the sounding" to every Volume I plate: a worked example, the main trade-off, which figures are published and which are made up, and links to the sources. Sources and the date each plate was last checked live in `src/plates/sources.data.ts`; each footer shows its date.
- **Changed** Plate I to today's window sizes. One session runs in a million-token window and a 200K one, drawn to the same scale. A dial adds turns of work until each window compacts, and a second control moves the point where it does. Context rot and prompt caching are explained.
- **Changed** Plate II from the system prompt alone to five layers of instruction: system prompt, project file, memory, skills and your message. It charts when each one loads and what compaction leaves of it, and says that instructions steer a model but don't bind it.
- **Added** a second route to Plate III, agentic search, drawn beside vector search with what each brought into the window, and a guide to which one fits.
- **Changed** Plate IV: the route now loops from Sampling back to Embedding, one lap per token. An effort control shows how thinking adds laps before the answer. The footer's scale bar, which measured nothing, is gone.
- **Changed** Plate IV·Detail: the sounding works through the softmax step by step, from the same constants the controls use. The continuation that claimed a token is "about four characters" no longer does.
- **Added** shared controls (`Dial`, `ChipGroup`) built on native sliders and radio buttons, and loop routes in `plotRoutes`: over the top of a row, or up the left of a stack.
- **Analytics** two events, `cta-plate-control` and `cta-sounding` (7 of at most 15).
- **Tests** the browser checks now open every sounding before they look for small text, overflow, collisions and axe violations. `e2e/soundings.spec.ts` works the controls and soundings by keyboard and by touch.

## [2026-12-29] — Revamp phase 2: responsive foundation

- **Changed** the layout: sheets fill the column they are given, restack by their own width with container queries, and grow with their text. The fixed 1280×960 canvas and its CSS `zoom` are gone (`useScaleToFit`, `stageZoom`).
- **Changed** the type: no text is set below 12px and no sentence below 15px, at any width. Before, the scaled stage brought labels down to about 3px on a phone. Dim label colours that missed 4.5:1 contrast moved up the ink ramp; `ink-dim` is now for strokes only.
- **Added** a station menu in the header below 1100px, where the station rail has no room. It is a native popover, so Escape, tapping away and returning focus come from the browser.
- **Added** `RouteDiagram`: it measures stations laid out in ordinary CSS and draws the routes between them, so a workflow can restack without hand-placed coordinates. Plates IV·Detail and VI use it.
- **Changed** the drawings for small screens: the home map unrolls into one route, Plate I's labels become a key, Plate IV's passage runs downwards, and Plate IV·Detail's dials sit next to the stations they change.
- **Changed** Plate III: each document now sits exactly in proportion to its distance (1 − similarity). Unit-tested.
- **Changed** navigation: going to a station moves keyboard focus there too, deep links land again once the web fonts are in, and the page has one `h1` with an `h2` per plate.
- **Fixed** the entrance on phones: it waited for 15% of a plate to be on screen, which a tall plate can't show at once.
- **Tests** `e2e/responsive.spec.ts` checks every plate at 320, 390, 768, 1100 and 1440px for small text, text outside its panel, colliding labels and routes that miss their station. The axe pass now covers phone and desktop widths and no longer defers colour contrast.

## [2026-12-29] — Revamp phase 1: repairs

- **Fixed** phones and tablets: the left side of every plate was cut off and unreachable (198px at a 390px viewport). `useScaleToFit` read `window.innerWidth`, which mobile browsers inflate to cover the overflowing unscaled stage; it now reads the layout viewport's `clientWidth`, before first paint. Phones also get a narrower page gutter. An e2e test asserts all 11 sections fit at 390px and 768px.
- **Fixed** Plate I: the context bar is drawn true to its 128K axis (System was 0.4K but filled 10% of the bar), with leader lines out to the labels. The footer's false `1 SQUARE = 1,024 TOKENS` scale is replaced.
- **Fixed** Plate III: distance from the query now rises as similarity falls for every document, as the caption says (doc-07 at 0.87 was drawn farther out than doc-22 at 0.84). Unit-tested.
- **Changed** Plate IV·Detail: sampling is real. DRAW TOKEN picks from the renormalized nucleus and the output sentence follows the pick; before, the "drawn" token was always the likeliest one. Station cards are opaque so the route line no longer crosses their text.
- **Added** a 1200×630 social preview image (`public/og.png`) and its Open Graph / Twitter tags.
- **Security** non-breaking `npm audit fix` plus React 19.3. The remaining advisories are all in dev tooling and need the Vitest and jsdom major upgrades planned for phase 5.

## [2026-07-08] — Design-handoff visual fixes (Plates VI · VII · Colophon) + README showcase

Four-point correction pass against the updated design reference (screens 08/09/11), one commit per fix, followed by a public-facing README overhaul.

- **Security** `npm audit fix` to zero known vulnerabilities (was 2 critical / 2 high / 1 moderate / 1 low, all in dev tooling): vitest ≥ 3.2.6 (UI-server arbitrary file read), vite ≥ 7.3.4 (`server.fs.deny` bypass + launch-editor NTLMv2 disclosure, Windows), form-data (CRLF injection), js-yaml (merge-key DoS), esbuild (dev-server file read, Windows). Lockfile-only — the shipped bundle is byte-identical; full gate suite (typecheck · lint · 134 unit · 12 a11y · build · 24 e2e · 11 a11y-e2e) green after the bumps. GitHub repo About/description/topics refreshed to match the Atlas (the old description predated the rebuild and claimed "real numbers from GPT-2 small", contradicting the honesty rule).
- **Changed** README into a showcase landing page: centered masthead with live-site link and badge row, three committed product screenshots (`docs/screens/` — home route map, Plate IV·Detail interactive sounding, Plate VI scouting party), an "Under the hood" section (no-router scroll architecture, fixed 1280×960 sheet + CSS zoom, real decode math, motion grammar, self-hosted fonts, a11y gates, cookieless analytics ceiling), and a project-structure tree. The honesty section stays up top, verbatim in spirit: every number illustrative, only the math real.

- **Fixed** Plate VI (*The Scouting Party*): the fan-out/fan-in route SVG was stretched to fill the flexible diagram area (`preserveAspectRatio="none"` + `h-full`) while the lead/subagent cards sat at fixed pixel positions, so the curves drifted off the cards and collided with the caption. The diagram is now a fixed 1088×470 canvas — SVG at its natural 1:1 viewBox scale, cards and route labels pixel-positioned inside the same canvas — vertically centered in the remaining sheet height, with the caption moved out of the canvas into normal flow below it. Site rule, now commented at the source: never scale a route SVG independently of its pixel-positioned overlays. (Audited the home hero map, Plate V, Plate III, and Plate IV·Detail for the same defect: none drift — their SVGs are either at fixed natural size or share a normalized %-coordinate space with their overlays.)
- **Fixed** Plate VII (*The Circuit*): the "Reason" label overlapped the top station circle. All three station labels now take the corrected reference geometry — Reason centered on the panel (circle cx = panel center) with its glyphs ~14px clear above the circle, Observe right-aligned (`left:0, width:112px`) and Act offset (`left:358px`) for an ~11px gap to their circles, both vertically centered on the circle centers (tops 278→274). The whole circuit block (470×430 panel + iterations/stop-conditions column, a 1088×430 canvas) is now vertically centered in the sheet's remaining height instead of pinned under the lede.
- **Fixed** Colophon (*About*): the intro paragraph sat in the full-width header block, pushing the two-column grid down until the edition index's final row (APP. · Gazetteer of Terms) clipped past the sheet bottom. The intro now opens the grid's LEFT column (max-width 620px, margin 0 0 30px) above THE PREMISE; the grid starts directly under the H1 (margin-top 26px), so the right column (COLOPHON card + IN THIS EDITION) top-aligns with the intro's first line and the full index through APP. fits with clear margin above the footer rule (measured: card top Δ0px from intro top; 14px clearance below the APP. row).

## [Unreleased] — The Atlas rebuild (branch `feat/atlas-rebuild`)

Full product replacement: "Inside an LLM" → **The Atlas**, a nautical-chart-themed single-page explainer of LLM internals (7 plates + Plate IV·Detail in two volumes, gazetteer, colophon). Recreated natively from the design handoff in the existing Vite + React 19 + TS strict + Tailwind v4 stack. One commit per milestone.

### M0 — Theme + scaffold

- **Added** Atlas `@theme` design tokens (page/sheet/panel surfaces, gold + blue accents, 8-step ink ramp, Fraunces/Hanken Grotesk/Spline Sans Mono families, sheet shadow, motion durations). Dark only — no light mode.
- **Added** self-hosted variable fonts (latin subsets, `public/fonts/*.woff2`) replacing all third-party Google Fonts requests; preloads in `index.html`.
- **Added** `src/plates/plates.config.ts` — successor to `scenes.config.ts`: 11 canonical section ids (`home`, `plate-i`…`plate-vii`, `plate-iv-detail`, `gazetteer`, `about`), rail labels/groups, header-nav mapping, volume-divider placement.
- **Added** `<PlateSheet>` chart frame (1280×960 sheet, 48px survey grid, double gold frame at insets 34/42, tick strips, chart/hero variants) plus `PlateTitleRow`/`PlateLede`/`PlateFooter`, `<VolumeDivider>`, `<AtlasSection>` (unique landmark labels).
- **Changed** `App.tsx` to the Atlas scroll column (1280 canvas, 36px section gap, volume dividers); placeholder plate components stubbed for the M2–M5 workstreams.
- **Changed** `npm run lint` to ignore the vendored design-handoff prototype files.

### M1 — Shell + navigation

- **Added** sticky `<AtlasHeader>` (brand mark + CHARTS · GLOSSARY · ABOUT, active item follows the scroll-spy section's nav group) and fixed `<StationRail>` (11 stations under VOLUME I / VOLUME II / REFERENCE captions, gold active marker, hidden below 1100px).
- **Added** `<RouteLink>` (real `#/{id}` anchors with offset-aware smooth scrolling), `AtlasNav` context, `useScaleToFit` (CSS `zoom` scales the 1280px canvas to the viewport; rail-aware available width).
- **Changed** hook internals per the handoff spec: `useScrollSpy` now uses the viewport-midpoint rule behind rAF (was IntersectionObserver), `useHashSync` writes `#/{id}` slugs via replaceState, `useKeyboardNav` pages with ←/k and →/j (was ↑/↓), `scrollToScene` offsets by header height × stage zoom + 26px (was scrollIntoView).
- **Changed** hook unit tests to the new behaviors; shell tests cover header/rail rendering and active-state mapping.

### M2 — Volume I plates

- **Added** `PlateI` (*The Boundaries of Memory*): 128K context-window transect — axis, six-segment bar (System/Retrieved/Conversation/Input/Reserved-hatch/Open) with leader lines and token counts, three-column notes grid, `1 SQUARE = 1,024 TOKENS` footer.
- **Added** `PlateII` (*Standing Orders*): pinned SYSTEM message stack + six order entries + `COST · 412 TOKENS` callout.
- **Added** `PlateIII` (*Bearings from Afar*): 760×360 vector-space SVG (solid near-docs vs dashed far-docs with similarity scores), `RETRIEVED → CONTEXT` panel, five-step retrieval pipeline strip.
- All copy verbatim from the design reference; all numbers illustrative and commented as such. Render tests per plate.

### M3 — The Inference Passage + Plate IV·Detail

- **Added** `PlateIV` (*The Inference Passage*): seven stations on a dashed gold route with abstract glyph cards (text lines, token chips, embedding/attention heat grids, probability bars, nucleus rows, output caret) and the token scale-bar footer.
- **Added** `PlateIVDetail` (*The Passage, Sounded*): the prompt "What is a token?" charted across seven positioned cards on a 1088×586 canvas with a dashed connecting polyline, plus live **temperature / top-p / decode** controls that recompute the Prediction and Sampling cards instantly.
- **Added** `nextToken.ts` — pure next-token distribution math matching the prototype exactly: `softmax(logit / max(T, 0.05))`, descending sort, `cum < topP` nucleus rule, greedy ⇒ rank 1; fixed illustrative candidate logits (A 3.0 · The 2.3 · In 1.4 · Each 0.9 · Tokens 0.7 · Think 0.2). 9 unit tests cover sharpening, flattening, nucleus boundaries, greedy strings, and bar widths.

### M4 — Volume II plates

- **Added** `PlateV` (*The Self-Directed Survey*): the reason → act → observe agent loop as dashed gold arcs with GOAL/ANSWER arrows, the five-instrument panel, and the three-step run log.
- **Added** `PlateVI` (*The Scouting Party*): lead-agent fan-out/fan-in — dashed gold dispatch curves and solid blue findings curves (stretched-viewBox rendering faithfully preserved), three isolated-context subagent cards with RETURNS token bars.
- **Added** `PlateVII` (*The Circuit*): the closed loop with turn markers, the three-turn iterations table, and the goal-met / step-limit / no-progress stop conditions.
- SVG marker ids namespaced per plate (`pv-`/`pvi-`/`pvii-`) so arrowheads can't collide on the one-scroll page. 22 render tests.

### M5 — Reference screens

- **Added** `HomePlate` hero: kicker, display H1, stat block, and the chart-panel route map — SVG route network plus station rings, the Plate IV gateway diamond, and the Plate V bullseye, with seven clickable station labels routing to their plates.
- **Added** `GazetteerPlate` + `gazetteer.data.ts`: 17 alphabetized entries (term · plate ref · one-line definition), every entry a cross-link to its plate; the `17 ENTRIES` footer count derives from the data.
- **Added** `ColophonPlate` (*About the Atlas*): premise, HOW TO READ THESE CHARTS legend, colophon card, and the clickable IN THIS EDITION plate index.
- Shell test queries scoped to header/rail/dividers now that hero and colophon legitimately repeat those strings.

### M6 — Motion, a11y, analytics, ship

- **Added** `useAtlasEntrance`: per-section entrance grammar (sheet 620ms rise, SVG dash-draw 760ms with 40ms stagger, circle pop 520ms with 26ms stagger; IntersectionObserver 0.15, once per section) + ambient loops (gold dashed routes flow at ~14px/s, hollow halo circles pulse 2.4s). Entrances run on `motion`; ambient loops on the Web Animations API (motion's `animate()` does not reliably loop `stroke-dashoffset`). Everything is skipped under `prefers-reduced-motion` — verified statically visible.
- **Changed** analytics to the Atlas taxonomy (5 of ≤15 events): `scene-reached` re-pointed at the 11 section ids via `useTrackSceneReach`; `cta-rail-jump`, `cta-nav`, `cta-route-link`, `cta-decode-control` fire declaratively via `data-umami-event` attributes.
- **Changed** test suites to the Atlas: per-plate vitest-axe suite + app-shell axe; Playwright specs rewritten (a11y sweep across all 11 sections, happy path, navigation shell incl. reduced-motion keyboard determinism, Plate IV·Detail decode controls). 134 unit/a11y tests + 24 e2e tests green.
- **Removed** all dead old-site code: `src/scenes`, `src/prologue`, old components/contexts/hooks, `src/data` datasets, `src/utils`, old motion module, ~75 obsolete test files; dropped unused `d3-scale`, `d3-scale-chromatic`, `zod` dependencies and the d3 vendor chunk.
- **Changed** `index.html` meta/title to The Atlas; `CLAUDE.md`/`README.md` rewritten to describe the shipped product (all-illustrative honesty discipline); design-handoff paths scrubbed from source comments and gitignored.

---

## [2026-06-23] — One-scroll cutover (Sub-Plan E)

**PR [#20](https://github.com/thanhthuynh/llm-visualization/pull/20) · `feat(cutover): Sub-Plan E — test canonicalization, OG/meta, CLAUDE.md corrections, docs/provenance sweep`**

### Added
- E2E `/#`-entry canonical test: all 14 implemented stations reachable from root hash.
- 14-station Playwright a11y coverage (expanded from 9 to cover all Part-1 + Part-2 + Compare + About).
- Deterministic keyboard-nav E2E spec (settled flake from rail-label refactor).

### Changed
- `index.html` OG/meta tags updated to reflect the 14-station one-scroll reality (title, description, `og:title`, `og:description`).
- `CLAUDE.md` corrected: `noUncheckedIndexedAccess` claim, 14-station architecture description, stale `landing/` references removed, analytics event count updated 10→7, motion budget note updated to prologue-accurate framing.
- CODEMAPS (`data.md`, `architecture.md`, `frontend.md`) refreshed to reflect prologue + 14 stations + 3 Act-2 datasets + new components (`WindowTape`, `ActDivider`, `EyebrowLabel` accent-capable, `railModel`, `@/motion/tokens`); `src/landing/` references removed.
- `CHANGELOG.md` backfilled with entries for PRs #16–#20.

---

## [2026-06-22] — Act 2: Around the model (Sub-Plan D)

**PR [#19](https://github.com/thanhthuynh/llm-visualization/pull/19) · `feat: Act 2 — Around the model (data layer + 5 Part-1 scenes; one-scroll Sub-Plan D)`**

### Added
- Three illustrative datasets + Zod schemas + loaders (all `status:'illustrative'`):
  - `conditioning.json` / `ConditioningDatasetSchema` / `loadConditioning` — System Prompt scene.
  - `retrieval-toy.json` / `RetrievalToyDatasetSchema` / `loadRetrievalToy` — RAG scene.
  - `hallucination-case.json` / `HallucinationCaseDatasetSchema` / `loadHallucinationCase` — Hallucination scene; `superRefine` asserts `top-1 ≠ truth` and `truth ∈ candidates`.
- Five Part-1 scene components: `InterludeScene`, `WindowScene`, `SystemScene`, `RagScene`, `HallucinateScene`.
- `WindowTape` shared component — context-window strip visual used across Part-1 scenes.
- `DatasetStatusSchema` (`'illustrative' | 'measured'`) + shared `refineMeasuredSource` guard in `schema.ts`.
- 14-station mount: `scenes.config.ts` updated with Part-1 scene entries (`part:'part1'`); `getMountedSceneIds()` now returns all 14 implemented stations.
- Unit tests for all three Act-2 datasets (schema validation, superRefine negative cases).
- A11y smoke tests for `WindowScene`, `SystemScene`, `RagScene`, `HallucinateScene`, `InterludeScene`.

---

## [2026-06-21] — Unified chrome (Sub-Plan C)

**PR [#18](https://github.com/thanhthuynh/llm-visualization/pull/18) · `feat: unified chrome — grouped rail, scene-aware top bar, entrance grammar (one-scroll Sub-Plan C)`**

### Added
- `railModel.ts` — typed `RailItem[]` builder; `ProgressRail` now renders grouped Part 1 / Part 2 / Compare / About sections with implementation-aware ticks.
- `ActDivider` component — visual separator between Part 1 and Part 2 in the scroll column.
- `EyebrowLabel` accent-capable — accepts `accent` prop; `TopBar` uses it to show active station name in its theme color.
- `scrollToScene` helper — reduced-motion-aware programmatic scroll; all nav sources (rail, keyboard, prev/next) route through it.
- `@/motion/tokens` (`src/motion/tokens.ts`) — shared entrance animation constants enforcing the ≤360 ms budget; used by all station entrance animations.
- Shared once-on-enter station entrance grammar — opacity/transform cascade capped at 360 ms, reduced-motion safe.

### Changed
- `ProgressRail` redesigned: grouped intro + part-label + station ticks + compare + about; dot labels collapsed to single `aria-label` per tick.
- `TopBar` pill now reflects the active scene accent color via `EyebrowLabel`.

---

## [2026-06-20] — Cinematic prologue (Sub-Plan B)

**PR [#17](https://github.com/thanhthuynh/llm-visualization/pull/17) · `feat: cinematic prologue as site entry (one-scroll Sub-Plan B)`**

### Added
- `src/prologue/` — cinematic 7-beat scroll-scrubbed intro (`PrologueAnimated`), reduced-motion static variant (`PrologueStatic`), mode selector (`PrologueMode`), beat config (`beats.config.ts`), per-beat components, snap geometry (`snap.ts`), `useBeatProgress`, `usePrologueGate`.
- "INTRO" tick in `ProgressRail` maps to `#intro` prologue anchor.
- Skip-intro affordance wired to the interlude forward target.
- Prologue E2E spec + a11y axe scan at `/`.

### Removed
- `src/landing/` — all 8 landing-page section files deleted. Copy and provenance prose migrated to the `AboutScene` finale.

### Changed
- Analytics: 3 dead landing-page events pruned from `events.ts` (10 → 7 named events).

---

## [2026-06-19] — One-scroll foundation (Sub-Plan A)

**PR [#16](https://github.com/thanhthuynh/llm-visualization/pull/16) · `feat: one-scroll foundation — /explorer→/ route collapse, body scroll model, registry-driven scene mount (Sub-Plan A)`**

### Added
- Registry-driven scene mount: `App.tsx` maps `SCENES` entries to `<SceneStation>` components; new scenes require only a `scenes.config.ts` entry + component file.

### Changed
- Route collapsed: `/explorer` → `/`. Single URL, single page.
- Scroll model: document/body scroll (was container-scroll); enables native scroll-snap across the full page.
- `scenes.config.ts` extended with `part` field (`'intro' | 'part1' | 'part2'`) to support grouped rail and `ActDivider` placement.

---

## [2026-06-02] — Analytics + Public Launch

**PR [#13](https://github.com/thanhthuynh/llm-visualization/pull/13) · `feat(analytics): Umami Cloud tracking + CF Pages deploy spec`**

### Added
- Umami Cloud tracking via vendor script in `index.html` with `%VITE_UMAMI_WEBSITE_ID%` placeholder Vite substitutes at build time.
- `src/analytics/events.ts` — canonical event-name union + typed payload interfaces (10 named events).
- `src/analytics/umami.ts` — typed `track()` wrapper; safely no-ops when `window.umami` is undefined.
- `src/analytics/useTrackSceneReach.ts` — once-per-session scene-reach hook with `useRef<Set>` dedupe.
- `data-umami-event="…"` declarative click tracking on landing CTAs, in-app navigation (rail, prev/next), and in-scene controls (chips, depth toggles, head selector, landing-preview toggle).
- `.env.example` documenting `VITE_UMAMI_WEBSITE_ID`.
- README "Deploy" + "Analytics" sections.
- Cloudflare Pages deployment spec.

### Tests
- `tests/analytics/umami.test.ts` — wrapper no-ops without `window.umami`; forwards args exactly when present.
- `tests/analytics/useTrackSceneReach.test.tsx` — dedupe across rerenders; re-emits on scene change; depth changes do not re-emit.

---

**PR [#12](https://github.com/thanhthuynh/llm-visualization/pull/12) · `fix(explorer): honor URL hash on initial mount so scene-card deep-links work`**

### Fixed
- Initial-mount hash sync — scene-card deep links from the landing page now scroll directly to the target scene.

### Tests
- App-level test spies on `scrollIntoView` to cover the `useLayoutEffect` initial-hash path.

---

## [2026-06-01] — Landing page

**PR [#11](https://github.com/thanhthuynh/llm-visualization/pull/11) · `Plan 10 — Landing page (full implementation)`**

### Added
- Six landing sections per `docs/landing-page-design-direction.md`:
  - Hero with eyebrow, H1, lede, CTA row, and animated chip-strip preview (~7.4 s cycle, reduced-motion safe).
  - "What you'll see" scene-card grid (7 cards + monogram cap, accent stripes, hover lift).
  - "Methods · Provenance" section with amber left-rule and inline definition list.
  - "Two ways to read it" Surface↔Deep toggle demo cross-fading Predict scene copy.
  - Tech-stack neutral mono section.
  - Footer with seven-dot pipeline strip, launch CTA, GitHub + MIT links, build-time commit hash.
- Build-time commit-hash plumbing into `vite.config.ts`.
- Landing-page routing (hash-based, no router).

---

## [2026-06-01] — Bug fixes + landing design

**PR [#10](https://github.com/thanhthuynh/llm-visualization/pull/10) · `Plan 9 — Decode-loop / nav-sync / Prev-style bug fixes + landing-page design`**

### Added
- `useScrollSpy` hook — wheel/trackpad scroll updates the progress rail.
- `docs/landing-page-design-direction.md` — landing-page design brief (Figma input).
- `docs/landing-page-brand-voice.md` — voice profile derived from in-app copy.

### Fixed
- Decode temperature slider now drives the live softmax distribution (not stale).
- SceneNav Prev button uses `text-text-primary` when enabled (was incorrect token).
- ESLint `no-undef` resolved via local IO type aliases in the affected test.

---

## [2026-06-01] — Canonical Tailwind classes

**PR [#9](https://github.com/thanhthuynh/llm-visualization/pull/9) · `refactor: canonical Tailwind classes + drop deprecated tsconfig baseUrl`**

### Changed
- `bg-(--color-X)` → `bg-X` and similar across the codebase where Tailwind v4's `@theme {}` auto-generates utilities.
- Pilot on `CaveatNote.tsx`, then propagated repo-wide.
- `docs/tailwind-migration/cheat-sheet.md` extended with the canonical-vs-arbitrary translation table.

### Fixed
- Dropped deprecated `tsconfig.baseUrl`; paths now resolve relative to tsconfig directly (TS 5+).
- Prefixed `tsconfig.paths` values with `./` (TS 5090 requires relative paths without `baseUrl`).

---

## [2026-06-01] — Tailwind migration

**PR [#8](https://github.com/thanhthuynh/llm-visualization/pull/8) · `refactor: migrate inline styles to Tailwind utilities + CSS-var passthrough`**

### Changed
- Five-wave migration of inline `style={{...}}` to Tailwind utilities:
  - Wave 1 — pure-static components (`CaveatNote`, `Chip`).
  - Wave 2 — primitive components.
  - Wave 3 — dynamic-style components (CSS-var passthrough pattern established).
  - Wave 4 — layout primitives.
  - Wave 5 — all nine scenes.
- `docs/tailwind-migration/cheat-sheet.md` documents the translation tables (layout, visual/typography, dynamic-value passthrough) and the 16 legitimate remaining inline-style exceptions.

### Tests
- Updated `ClaimTier` and `ProgressRail` tests to read CSS-var values instead of resolved styles.

---

## [2026-06-01] — Accessibility audit

**PR [#7](https://github.com/thanhthuynh/llm-visualization/pull/7) · `test(a11y): axe-core unit + E2E + audit doc; fix landmark-unique; defer color-contrast`**

### Added
- `vitest-axe` per-scene axe smoke tests (9 scenes + app shell = 10 unit tests).
- `@axe-core/playwright` E2E axe scan across all 9 scenes via rail navigation.
- `npm run a11y` + `npm run a11y:e2e` scripts.
- `docs/a11y/2026-06-01-audit.md` — full audit report with deferred follow-ups.

### Fixed
- **Serious — `landmark-unique`:** `<nav aria-label="Scene navigation">` repeated across all 9 scenes when rendered together. `SceneNav` now accepts an optional `label`; `SceneStation` passes `${title}: scene navigation` so every landmark is uniquely labeled. (Commit `289abe9`.)

### Deferred
- **Serious — `color-contrast` (9 occurrences):** every scene's accent text falls below 4.5:1 vs `#16161f`. Tracked as a brand-level follow-up: lighten the 7 accents OR restrict accent text to ≥14pt bold OR restrict accents to backgrounds + borders only.

### Status snapshot at ship
- 10/10 unit-axe pass · 9/9 E2E-axe pass (with color-contrast filtered) · 194/194 unit pass · lint clean · typecheck clean · `npm run build` 467 KB / 146 KB gzip.

---

## [2026-06-01] — ESLint hygiene

**PR [#6](https://github.com/thanhthuynh/llm-visualization/pull/6) · `chore(eslint): config hygiene — globals.node + .vite ignore + drop disable-no-undef`**

### Changed
- Added the `globals` package; split browser vs node globals per config file.
- Added `.vite` to ESLint ignores.
- Dropped `/* eslint-disable no-undef */` directives in `vite.config`, `vitest.config`, `playwright.config`, and `tests/setup` — proper globals coverage made them unnecessary.

---

## [2026-06-01] — Compare section

**PR [#5](https://github.com/thanhthuynh/llm-visualization/pull/5) · `feat: Compare section (Claude vs ChatGPT scale-up)`**

### Added
- `CompareScene` with the "convergence, not bigger-is-smarter" framing.
- `ClaimTier` — (a)(b)(c) tier badges on every claim row.
- `CompareTable` — tier-tagged claim rows with `lastUpdated`.
- `PhilosophyCard` — Constitutional AI / RLHF blocks.
- `TokenizerCount` — paired-card primitive.
- `ContextWindowBar` — paired-bars primitive (vendor-keyed colors).
- `src/data/compare.config.ts` — tier-tagged claims dataset.
- Compare rail dot enabled in `ProgressRail`; `'compare'` added to `SceneId` union (reuses predict accent).

### Tests
- E2E: `compare-section.spec.ts`; `mvp-flow` ArrowDown count updated for 9-stop pipeline.

---

## [2026-05-31] — Honesty-critical scenes

**PR [#4](https://github.com/thanhthuynh/llm-visualization/pull/4) · `feat: honesty-critical scenes (Embeddings + Attention)`**

### Added
- `EmbedScene` (cyan accent) with 2D meaning-space, axes, cluster ellipse, and contextual-shift dot.
- `EmbeddingSpace` SVG + `EmbeddingDot` (solid + ghost variants).
- `AttentionScene` with arcs, 8×8 attention matrix, head selector, and 2 CaveatNotes.
- `AttentionArc` — quadratic Bezier with weight-scaled stroke.
- `AttentionMatrix` — d3-magma ramp + causal mask.
- `HeadSelector` — 3-button group with `aria-pressed`.
- `cat.json` dataset; `PromptId` widened to `sky | cat`.

### Decided
- **3D embeddings dropped** in favor of 2D meaning-space per Figma. `react-three-fiber` / `three.js` removed from the recommended library set.

### Tests
- E2E: `honesty-scenes.spec.ts` covering Attention caveats + Embed meaning-space.

---

## [2026-05-31] — Figma fidelity polish

**PR [#3](https://github.com/thanhthuynh/llm-visualization/pull/3) · `feat: Figma-fidelity scene polish + desktop-responsive layout`**

### Changed
- Aligned all scenes to the Figma design-system tokens.
- Switched to desktop-responsive layout.

---

## [2026-05-31] — MVP scenes

**PR [#2](https://github.com/thanhthuynh/llm-visualization/pull/2) · `phase 2`**

### Added
- `PromptScene` with prompt field + example chips.
- `PromptField` with blinking caret.
- `TokenizeScene` with motion layout reflow + CaveatNote.
- `DecodeScene` with temperature slider + side-by-side distributions.
- `DistributionPair` (Decode deep view).
- `AssembleScene` with streaming reply + detokenize chain.
- `ReplyBubble` with streaming + `prefers-reduced-motion` support.
- Cross-scene MVP-flow E2E.

### Changed
- `App.tsx` now derives mounted scene IDs from `SceneConfig.implemented`.

---

## [2026-05-31] — Foundation + reference scene

**PR [#1](https://github.com/thanhthuynh/llm-visualization/pull/1) · `Feat/llm explainer foundation`**

### Added
- **Design tokens** (Tailwind v4 `@theme {}` block): seven accent hex values, dark surface palette, typography (Space Grotesk / Inter / Space Mono), radii, spacing.
- **Data layer:** `sky.json` precomputed GPT-2-small dataset; Zod schema + loader with required provenance.
- **Context providers:** `DepthContext` (Surface/Deep), `RunningExampleContext` (selected prompt + dataset).
- **Cross-cutting hooks:** `useHashSync` (scroll-snap deep linking), `useKeyboardNav` (arrows / PageUp / PageDown).
- **Primitives:** `EyebrowLabel`, `AccentRule`, `Chip`, `DataBar`, `CaveatNote`, `DeepToggle`, `ProgressRail`, `TopBar`, `SceneStation`.
- **Reference scene:** `PredictScene` end-to-end with temperature slider — the pattern every subsequent scene mirrors.
- **About scene:** provenance / illustrative-model note; dataset source string surfaced in UI.
- **A11y:** `DataBar` honors `prefers-reduced-motion`.
- **README:** status, provenance note, run/test commands.
- **E2E foundation:** Playwright happy-path covering `PredictScene` + a11y basics.

---

## Pre-foundation — initial scaffold

Vite + React 19 + TypeScript strict scaffold, Tailwind v4 install, ESLint + Prettier configuration, Vitest + Playwright test plumbing.

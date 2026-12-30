<h1 align="center">The Atlas — an atlas of language models</h1>

<p align="center"><em>From the boundaries of a context window to agents that ship real work:<br>the whole territory of a modern LLM, charted as one map.</em></p>

<p align="center">
  <a href="https://llm-visualization.pages.dev"><strong>Explore the live site →</strong></a>
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-d8a657">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-5b8fb0">
  <img alt="TypeScript 7 strict" src="https://img.shields.io/badge/TypeScript-7%20strict-5b8fb0">
  <img alt="Tailwind v4" src="https://img.shields.io/badge/Tailwind-v4-5b8fb0">
  <img alt="Tested with Playwright and axe" src="https://img.shields.io/badge/tested-Playwright%20%2B%20axe-d8a657">
</p>

[![The Atlas home chart — three stretches of coast, one for each volume, with the twelve plates as ports and a suggested route lit in gold](docs/screens/home.png)](https://llm-visualization.pages.dev)

**The Atlas** is a single-page, nautical-chart-themed explainer of LLM internals. It treats a language model as territory to be surveyed: every concept is a numbered chart plate, every process a route, every budget a sounding taken in tokens. One continuously scrolling page that restacks from desktop to phone, with a station rail (a menu on small screens), hash deep-links (`#/plate-iv`), keyboard paging (`←`/`k`, `→`/`j`), and per-plate entrance animations that fully stand down under `prefers-reduced-motion`. Dark only — dark is the design.

---

## Honesty — read this first

**Numbers on this site are illustrative unless a plate says where they were published.** Token counts, similarity scores, attention weights, and the candidate logits behind the interactive decode controls are fixed design values, not measurements of any real model. Each plate's "Read the sounding" panel says which of its figures are made up and which are published, and links to the sources. [`sources.data.ts`](src/plates/sources.data.ts) keeps those links in one file, with the date each plate was last checked against them. Plate XII is the exception, with nothing made up: it follows [a real pull request](https://github.com/thanhthuynh/llm-visualization/pull/25) in this repo.

The math is real too: Plate IV·Detail runs an exact softmax with temperature scaling and top-p nucleus truncation over its illustrative logits, live, as you move the sliders. The site never claims to visualize a frontier model's internals — providers do not expose them.

---

## The charts

| Plate | Title | Subject |
|---|---|---|
| — | **Home** | A chart of the whole territory, with three suggested routes to pick from: New to AI, Building agents, Working with Claude Code |
| I | *The Boundaries of Memory* | The context window — a million tokens and 200K on one scale, filled turn by turn until they compact |
| II | *Standing Orders* | Layers of instruction — what the model reads at four moments of a session, and when each layer loads |
| III | *Bearings from Afar* | Retrieval — search by meaning, with a dial for how many documents to fetch, or search as you go, step by step, and which fits |
| IV | *The Inference Passage* | Prompt → tokenize → embed → attend → predict → sample → output, one lap per token, and what an effort setting adds |
| IV·D | *The Passage, Sounded* | One prompt through all seven stations, with live temperature / top-p / decode controls |
| V | *The Self-Directed Survey* | Agents — the model picks each step, the harness around it does the rest, one run step by step |
| VI | *The Scouting Party* | Subagents — three scouts, or a lead that reads everything itself, what each way costs, and who holds the plan |
| VII | *The Circuit* | Long-running loops — five sessions, each starting from the notes the last one left |
| VIII | *The Five Crossings* | Workflow patterns — one job crossing by chain, routing, parallel lanes, a lead with workers, or a review loop, and when each one fits |
| IX | *The Harbor* | Protocols — one tool call out to a server and back over MCP, before and after its July 2026 release, with A2A beside it |
| X | *The Chandlery* | Add-ons — project file, MCP server, subagent, hook and skill, what each puts in the window and when, and four of them packed as one plugin |
| XI | *The Fleet* | Orchestration — a script that sends out 48 agents, has others check what they find, and hands back one report |
| XII | *The Ship's Log* | Shipping — one real change to this site, from brief to release, with what a person, an agent and plain code each did |
| App. | *Gazetteer of Terms* | 55 terms in five groups, with search; each links to its plate, or to a source when no plate draws it |
| 00 | *About the Atlas* | Colophon and how to read these charts |

### Plate I — two windows, one scale

Add turns of work and watch a million-token window and a 200K one fill, then compact. Under it, as under every plate, "Read the sounding" opens a worked example, the main trade-off and the sources.

![Plate I — a million-token context window and a 200K one drawn to the same scale, with a slider that adds turns of work](docs/screens/plate-i.png)

### Plate IV·Detail — the live decoder

Move the **temperature** and **top-p** sliders or flip **sampling/greedy** and watch the prediction bars and nucleus cutoff recompute instantly — an exact softmax running in the page.

![Plate IV Detail — the prompt "What is a token?" charted across seven stations with live temperature, top-p, and decode controls](docs/screens/plate-iv-detail.png)

### Plate VI — the scouting party

A lead agent sends three subagents down separate trails, and their bars show how much each one read against how little it brought back. Have the lead do the reading itself, and its own window fills instead. Below are the cost, when not to send scouts, and how a team that shares its plan differs.

![Plate VI — a switch between three scouts and the lead, then a lead agent that sends dashed gold orders to three subagents and gets blue findings back, above a cost comparison and two drawings of who holds the plan](docs/screens/plate-vi.png)

### Plate VIII — the five crossings

One job, putting a harbor guide into French, makes the crossing five ways: a chain, a routed call, parallel lanes, a lead with workers, and a review loop. Pick one and its calls light up in order, with what happens, what to watch for and how Claude Code does it underneath.

![Plate VIII — five workflow patterns to pick from, with the picked one, prompt chaining, drawn as a crossing from an English shore to a French one](docs/screens/plate-viii.png)

---

## Under the hood

- **No routing library.** One scrolling document. The active section is the last one whose top passed the viewport midpoint (a rAF-throttled scroll listener), mirrored to `#/{id}` via `replaceState`; deep links land the right plate under the header on a fresh load.
- **Charts that restack.** Every plate lays out by its own width with container queries, from a 320px phone to a wide desktop. [`RouteDiagram`](src/components/RouteDiagram.tsx) measures the stations wherever they land and draws the routes between them. A Playwright check fails on text below 12px, colliding labels, or a route that misses its station.
- **A home chart with rules of its own.** [`homeChart.ts`](src/plates/homeChart.ts) grows each coast from a few points and a fixed seed. Tests fail if a route crosses land or a port it doesn't call at, or if a name hangs over the sea.
- **Sourced and dated.** Every plate ends in a [`Sounding`](src/components/Sounding.tsx) that reads its sources and review date from one data file, so a review can walk the list and see what has gone stale.
- **Real math over illustrative inputs.** [`src/plates/nextToken.ts`](src/plates/nextToken.ts) implements the decode pipeline exactly — softmax with temperature clamped to ≥ 0.05, descending sort, `cum < top-p` nucleus rule, greedy ⇒ rank 1 — with unit tests proving the distribution.
- **A fixed motion grammar.** Each plate enters once — sheet rises, routes dash-draw, stations pop — then gold routes flow and hollow halos pulse quietly, for as long as the plate is on screen. Entrances run on the `motion` library, ambient loops on the Web Animations API, and *all of it* is skipped under `prefers-reduced-motion` with content fully visible.
- **Self-hosted typography.** Fraunces, Hanken Grotesk, and Spline Sans Mono ship as latin variable woff2 from [`public/fonts/`](public/fonts) — no third-party font requests.
- **Accessibility as a release gate.** Every section is a uniquely labelled landmark; every control on a plate is a native slider, radio button or checkbox, which keyboard paging leaves alone. axe runs twice — per plate in jsdom (`vitest-axe`) and across every live section in Chromium at phone and desktop widths, colour contrast included (`@axe-core/playwright`).
- **Cookieless analytics with a hard ceiling.** PostHog in its cookieless mode, which keeps nothing in the browser, with ≤ 15 named events of the site's own (currently 7). It loads after the page has rendered; click events are declarative `data-track` attributes, and without a project token nothing loads or is sent.

## Develop

```bash
nvm use            # Node 24
npm install
npm run dev        # localhost:5173
```

| Command | What it does |
|---|---|
| `npm run build` | Typecheck + production build to `dist/` |
| `npm test` | Vitest unit + a11y-unit suites |
| `npm run e2e` | Playwright E2E (Chromium) |
| `npm run a11y` / `npm run a11y:e2e` | axe scans — per plate (jsdom) and across every live section |
| `npm run lint` / `npm run format` | ESLint (zero-warning policy) / Prettier |

```
src/
├── app/          # nav context + cross-cutting hooks (scroll-spy, hash sync, keyboard)
├── components/   # chart-sheet frame primitives, route diagram, controls, soundings, header, station rail
├── plates/       # one screen per section + plates.config.ts (single source of truth) + sources + pure math
├── motion/       # entrance + ambient animation grammar
└── analytics/    # PostHog loader, event taxonomy, scene-reach hook
```

Deployed on Cloudflare Pages from `main`; every PR gets a preview URL. Per-release notes live in [CHANGELOG.md](CHANGELOG.md).

## License

MIT — see [LICENSE](LICENSE).

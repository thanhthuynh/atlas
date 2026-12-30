import type { SectionId } from '@/plates/plates.config'

/**
 * What each plate rests on, and when it was last checked. One file, so a review
 * can walk the list and find what has gone stale: open each source, correct the
 * plate, then move its `reviewed` date.
 */
export interface Source {
  title: string
  /** Who published it, with the year for anything that isn't kept current. */
  from: string
  url: string
  /** What the plate takes from it. */
  backs: string
}

export interface PlateRecord {
  /** ISO date of the last review. */
  reviewed: string
  sources: ReadonlyArray<Source>
}

const CLAUDE_CODE_DOCS = 'Claude Code docs'
const CLAUDE_PLATFORM_DOCS = 'Claude Platform docs'
const MCP_SPEC = 'MCP specification'

/**
 * Where the gazetteer sends a reader for a term that no plate draws. Several
 * terms can share one page.
 */
export const GLOSSARY_SOURCES = {
  checkpointing: {
    title: 'Checkpointing',
    from: CLAUDE_CODE_DOCS,
    url: 'https://code.claude.com/docs/en/checkpointing',
    backs: 'When a checkpoint is made, and what going back restores',
  },
  contextEngineering: {
    title: 'Effective context engineering for AI agents',
    from: 'Anthropic, 2025',
    url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
    backs: 'Context engineering, and loading things just in time',
  },
  contextualRetrieval: {
    title: 'Introducing Contextual Retrieval',
    from: 'Anthropic, 2024',
    url: 'https://www.anthropic.com/research/contextual-retrieval',
    backs: 'What reranking does, and what it adds',
  },
  evals: {
    title: 'Demystifying evals for AI agents',
    from: 'Anthropic, 2026',
    url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
    backs: 'What an eval is',
  },
} satisfies Record<string, Source>

export type GlossarySourceId = keyof typeof GLOSSARY_SOURCES

export const PLATE_RECORDS = {
  'plate-i': {
    reviewed: '2026-12-29',
    sources: [
      {
        title: 'Context windows',
        from: CLAUDE_PLATFORM_DOCS,
        url: 'https://platform.claude.com/docs/en/build-with-claude/context-windows',
        backs: 'What counts toward the window',
      },
      {
        title: 'Models overview',
        from: CLAUDE_PLATFORM_DOCS,
        url: 'https://platform.claude.com/docs/en/models/overview',
        backs: 'Windows of a million and 200,000 tokens',
      },
      {
        title: 'Model configuration',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/model-config',
        backs: 'Where compaction runs, and why the default is 400K',
      },
      {
        title: 'Prompt caching',
        from: CLAUDE_PLATFORM_DOCS,
        url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching',
        backs: 'What a cache write and a cache read cost',
      },
      {
        title: 'Context Rot',
        from: 'Chroma, 2025',
        url: 'https://trychroma.com/research/context-rot',
        backs: 'Recall falling as the input grows, across 18 models',
      },
      {
        title: 'Lost in the Middle',
        from: 'Liu et al., 2023',
        url: 'https://arxiv.org/abs/2307.03172',
        backs: 'Details in the middle being missed most',
      },
    ],
  },
  'plate-ii': {
    reviewed: '2026-12-29',
    sources: [
      {
        title: 'Extend Claude Code',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/features-overview',
        backs: 'When each layer loads, and what it costs',
      },
      {
        title: 'Explore the context window',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/context-window',
        backs: 'The example session, and what survives compaction',
      },
      {
        title: 'How Claude remembers your project',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/memory',
        backs: 'Project files, saved notes and the 200-line advice',
      },
      {
        title: 'Best practices for Claude Code',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/best-practices',
        backs: 'Instructions a model may miss, and rules that always run',
      },
      {
        title: 'AGENTS.md',
        from: 'Agentic AI Foundation',
        url: 'https://agents.md/',
        backs: 'The project file that many coding agents share',
      },
      {
        title: 'System prompts',
        from: CLAUDE_PLATFORM_DOCS,
        url: 'https://platform.claude.com/docs/en/release-notes/system-prompts/overview',
        backs: 'Real system prompts, published in full',
      },
    ],
  },
  'plate-iii': {
    reviewed: '2026-12-29',
    sources: [
      {
        title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
        from: 'Lewis et al., 2020',
        url: 'https://arxiv.org/abs/2005.11401',
        backs: 'The paper that named the first route',
      },
      {
        title: 'Introducing Contextual Retrieval',
        from: 'Anthropic, 2024',
        url: 'https://www.anthropic.com/research/contextual-retrieval',
        backs: 'The failure rates, and when to skip retrieval',
      },
      {
        title: 'Effective context engineering for AI agents',
        from: 'Anthropic, 2025',
        url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
        backs: 'Searching as you go, and mixing both routes',
      },
      {
        title: 'Is Grep All You Need?',
        from: 'Sen et al., 2026',
        url: 'https://arxiv.org/abs/2605.15184',
        backs: 'Plain text search against vector search',
      },
    ],
  },
  'plate-iv': {
    reviewed: '2026-12-29',
    sources: [
      {
        title: 'Attention Is All You Need',
        from: 'Vaswani et al., 2017',
        url: 'https://arxiv.org/abs/1706.03762',
        backs: 'The transformer, attention and one token per step',
      },
      {
        title: 'Thinking',
        from: CLAUDE_PLATFORM_DOCS,
        url: 'https://platform.claude.com/docs/en/build-with-claude/thinking',
        backs: 'What thinking does, shows and costs',
      },
      {
        title: 'Effort',
        from: CLAUDE_PLATFORM_DOCS,
        url: 'https://platform.claude.com/docs/en/build-with-claude/effort',
        backs: 'The five settings and what they change',
      },
    ],
  },
  'plate-iv-detail': {
    reviewed: '2026-12-29',
    sources: [
      {
        title: 'The Curious Case of Neural Text Degeneration',
        from: 'Holtzman et al., 2019',
        url: 'https://arxiv.org/abs/1904.09751',
        backs: 'Top-p, there called nucleus sampling',
      },
      {
        title: 'Glossary',
        from: CLAUDE_PLATFORM_DOCS,
        url: 'https://platform.claude.com/docs/en/about-claude/glossary',
        backs: 'Tokens, temperature, and why zero still varies',
      },
      {
        title: 'Claude Opus 5.6 migration guide',
        from: CLAUDE_PLATFORM_DOCS,
        url: 'https://platform.claude.com/docs/en/models/opus-5-6/migration-guide',
        backs: 'A model that no longer takes these dials',
      },
    ],
  },
  'plate-v': {
    reviewed: '2026-12-29',
    sources: [
      {
        title: 'How the agent loop works',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/agent-sdk/agent-loop',
        backs: 'What a turn is, and what ends the loop',
      },
      {
        title: 'How Claude Code works',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/how-claude-code-works',
        backs: 'What a harness is, and what tools add',
      },
      {
        title: 'Choose a permission mode',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/permission-modes',
        backs: 'What runs on its own and what waits',
      },
      {
        title: 'Best practices for Claude Code',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/best-practices',
        backs: 'Stopping when the work looks done, checks and hooks',
      },
      {
        title: 'Building effective agents',
        from: 'Anthropic, 2024',
        url: 'https://www.anthropic.com/research/building-effective-agents',
        backs: 'Workflows against agents, and errors that add up',
      },
      {
        title: 'ReAct: Synergizing Reasoning and Acting in Language Models',
        from: 'Yao et al., 2022',
        url: 'https://arxiv.org/abs/2210.03629',
        backs: 'The paper behind reason, act, observe',
      },
    ],
  },
  'plate-vi': {
    reviewed: '2026-12-29',
    sources: [
      {
        title: 'How we built our multi-agent research system',
        from: 'Anthropic, 2025',
        url: 'https://www.anthropic.com/research/multi-agent-research-system',
        backs: 'The cost multiples, the 90% and the party sizes',
      },
      {
        title: 'Create custom subagents',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/sub-agents',
        backs: 'When to send subagents, and when not to',
      },
      {
        title: 'Orchestrate teams of Claude Code sessions',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/agent-teams',
        backs: 'Shared task lists, and teammates that talk',
      },
      {
        title: 'Effective context engineering for AI agents',
        from: 'Anthropic, 2025',
        url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
        backs: 'How long a subagent’s summary runs',
      },
    ],
  },
  'plate-vii': {
    reviewed: '2026-12-29',
    sources: [
      {
        title: 'Effective harnesses for long-running agents',
        from: 'Anthropic, 2025',
        url: 'https://www.anthropic.com/research/effective-harnesses-for-long-running-agents',
        backs: 'Fresh sessions, a list, notes, and one feature at a time',
      },
      {
        title: 'Harness design for long-running application development',
        from: 'Anthropic, 2026',
        url: 'https://www.anthropic.com/research/harness-design-long-running-apps',
        backs: 'When a newer model no longer needs a fresh start',
      },
      {
        title: 'Loop engineering: Getting started with loops',
        from: 'Anthropic, 2026',
        url: 'https://claude.com/resources/articles/getting-started-with-loops',
        backs: 'What starts a loop, what stops it, and the name',
      },
      {
        title: 'Keep Claude working toward a goal',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/goal',
        backs: 'The parts of a goal, and the model that judges it',
      },
    ],
  },
  'plate-viii': {
    reviewed: '2026-12-29',
    sources: [
      {
        title: 'Building effective agents',
        from: 'Anthropic, 2024',
        url: 'https://www.anthropic.com/research/building-effective-agents',
        backs: 'The five patterns, when each fits, and starting with one call',
      },
      {
        title: 'Common agentic design patterns for AI agent workflows',
        from: 'Anthropic, 2026',
        url: 'https://claude.com/resources/articles/common-workflow-patterns-for-ai-agents-and-when-to-use-them',
        backs: 'What each pattern costs, and mixing them',
      },
      {
        title: 'Choose a design pattern for your agentic AI system',
        from: 'Google Cloud docs',
        url: 'https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system',
        backs: 'The other names for the same shapes',
      },
      {
        title: 'Best practices for Claude Code',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/best-practices',
        backs: 'Scripts, sessions side by side, and a second one as reviewer',
      },
      {
        title: 'Create custom subagents',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/sub-agents',
        backs: 'Choosing a subagent by its description',
      },
      {
        title: 'Commands',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/commands',
        backs: 'What /batch does, and its 5 to 30 units',
      },
    ],
  },
  'plate-ix': {
    reviewed: '2026-12-29',
    sources: [
      {
        title: 'The 2026-07-28 Specification',
        from: 'MCP blog, 2026',
        url: 'https://blog.modelcontextprotocol.io/posts/2026-07-28/',
        backs: 'What the July 2026 release took out, and why any copy can answer now',
      },
      {
        title: 'Key Changes, 2026-07-28',
        from: MCP_SPEC,
        url: 'https://modelcontextprotocol.io/specification/2026-07-28/changelog',
        backs: 'What every call carries now, and tickets in place of sessions',
      },
      {
        title: 'Transports, 2025-11-25',
        from: MCP_SPEC,
        url: 'https://modelcontextprotocol.io/specification/2025-11-25/basic/transports',
        backs: 'How a session worked, and what happened when one was lost',
      },
      {
        title: 'Multi Round-Trip Requests, 2026-07-28',
        from: MCP_SPEC,
        url: 'https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr',
        backs: 'A server’s question in the middle of a call',
      },
      {
        title: 'Tools, 2026-07-28',
        from: MCP_SPEC,
        url: 'https://modelcontextprotocol.io/specification/2026-07-28/server/tools',
        backs: 'What a tool call holds, and a person able to refuse it',
      },
      {
        title: 'Architecture overview',
        from: 'MCP docs',
        url: 'https://modelcontextprotocol.io/docs/learn/architecture',
        backs: 'Apps, clients and servers, on your computer or far away',
      },
      {
        title: 'A2A and MCP',
        from: 'A2A docs',
        url: 'https://a2a-protocol.org/latest/topics/a2a-and-mcp/',
        backs: 'Which one joins an agent to a tool, and which to another agent',
      },
      {
        title: 'What is A2A?',
        from: 'A2A docs',
        url: 'https://a2a-protocol.org/latest/topics/what-is-a2a/',
        backs: 'Agent cards, tasks, and what stays out of sight',
      },
      {
        title: 'Connect Claude Code to tools via MCP',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/mcp',
        backs: 'Adding a server, which releases it speaks, and trusting servers',
      },
      {
        title: 'Best practices for Claude Code',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/best-practices',
        backs: 'When a command is the easier way in',
      },
    ],
  },
  'plate-x': {
    reviewed: '2026-12-30',
    sources: [
      {
        title: 'Extend Claude Code',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/features-overview',
        backs: 'What each add-on is for, when it loads, and the sign that you need it',
      },
      {
        title: 'Explore the context window',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/context-window',
        backs: 'The example session that the gauge’s sizes are close to',
      },
      {
        title: 'Steering Claude Code',
        from: 'Anthropic, 2026',
        url: 'https://claude.com/resources/articles/steering-claude-code-skills-hooks-rules-subagents-and-more',
        backs: 'When to use a skill, and when a subagent',
      },
      {
        title: 'Create custom subagents',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/sub-agents',
        backs: 'A subagent’s own window, and why its tokens still count',
      },
      {
        title: 'Automate actions with hooks',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/hooks-guide',
        backs: 'What hooks are, and why they always run',
      },
      {
        title: 'Tool search tool',
        from: CLAUDE_PLATFORM_DOCS,
        url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool',
        backs: 'The size of five servers, and what looking tools up saves',
      },
      {
        title: 'Plugins overview',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/plugins/overview',
        backs: 'What a plugin holds and adds to each session, and what a marketplace is',
      },
      {
        title: 'Create a Claude Code plugin',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/plugins/create',
        backs: 'Where each file goes, and trying a plugin out',
      },
      {
        title: 'Plugin security and trust',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/plugins/security',
        backs: 'What a plugin can run on your computer',
      },
      {
        title: 'Agent Skills Overview',
        from: 'Agent Skills docs',
        url: 'https://agentskills.io/',
        backs: 'The open format for a skill, and how one loads',
      },
      {
        title: 'Agent Plugins',
        from: 'Agent Plugins docs',
        url: 'https://agent-plugins.org/',
        backs: 'The open format, and what a plugin can hold',
      },
      {
        title: 'Compatible Clients',
        from: 'Agent Plugins docs',
        url: 'https://agent-plugins.org/compatible-clients',
        backs: 'The apps that read the open format',
      },
    ],
  },
  'plate-xi': {
    reviewed: '2026-12-30',
    sources: [
      {
        title: 'Orchestrate subagents at scale with dynamic workflows',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/workflows',
        backs: 'What the script holds, its limits, and who holds the plan in all four',
      },
      {
        title: 'A harness for every task: dynamic workflows in Claude Code',
        from: 'Anthropic, 2026',
        url: 'https://claude.com/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code',
        backs: 'The three ways a long run goes wrong, and when a fleet is too much',
      },
      {
        title: 'LLM Evaluators Recognize and Favor Their Own Generations',
        from: 'Panickssery et al., 2024',
        url: 'https://arxiv.org/abs/2404.13076',
        backs: 'Models scoring their own answers higher',
      },
      {
        title: 'Agent orchestration',
        from: 'OpenAI Agents SDK docs',
        url: 'https://openai.github.io/openai-agents-python/multi_agent/',
        backs: 'Letting a model decide the next step, or letting code',
      },
      {
        title: 'Rewriting Bun in Rust',
        from: 'Bun, 2026',
        url: 'https://bun.com/blog/bun-in-rust',
        backs: 'The files, the agents, the cost, and the bugs that got through',
      },
      {
        title: 'Bun v1.4',
        from: 'Bun, 2026',
        url: 'https://bun.com/blog/bun-v1.4',
        backs: 'The first release written in Rust',
      },
      {
        title: 'Refute-or-Promote',
        from: 'Agarwal, 2026',
        url: 'https://arxiv.org/abs/2604.19049',
        backs: 'Ten reviewers agreeing on a hole that wasn’t there',
      },
    ],
  },
  'plate-xii': {
    reviewed: '2026-12-30',
    sources: [
      {
        title: 'Revamp phase 1: phone layout, truthful drawings, real sampling',
        from: 'pull request 25 on this site',
        url: 'https://github.com/thanhthuynh/llm-visualization/pull/25',
        backs: 'The repair, its test, its times, and what it left undone',
      },
      {
        title: 'feat: revamp phase 2 — responsive foundation',
        from: 'pull request 26 on this site',
        url: 'https://github.com/thanhthuynh/llm-visualization/pull/26',
        backs: 'The rebuild that came 41 minutes later',
      },
      {
        title: 'A tale of two viewports, part two',
        from: 'QuirksMode',
        url: 'https://quirksmode.org/mobile/viewports2.html',
        backs: 'The two widths that a phone’s browser can report',
      },
      {
        title: 'Best practices for Claude Code',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/best-practices',
        backs:
          'Being interviewed for a spec, checks that pass or fail, a fresh reviewer, and who has the last word',
      },
      {
        title: 'Choose a permission mode',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/permission-modes',
        backs: 'What plan mode does',
      },
      {
        title: 'Run parallel sessions with worktrees',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/worktrees',
        backs: 'What a worktree is',
      },
      {
        title: 'Automate work with scheduled tasks',
        from: CLAUDE_CODE_DOCS,
        url: 'https://code.claude.com/docs/en/routines',
        backs: 'Tasks that start on a release',
      },
      {
        title: 'About protected branches',
        from: 'GitHub docs',
        url: 'https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches',
        backs: 'Holding a merge until someone approves it',
      },
      {
        title: 'Preview deployments',
        from: 'Cloudflare Pages docs',
        url: 'https://developers.cloudflare.com/pages/configuration/preview-deployments/',
        backs: 'A copy of the site for each pull request',
      },
      {
        title: 'Rollbacks',
        from: 'Cloudflare Pages docs',
        url: 'https://developers.cloudflare.com/pages/configuration/rollbacks/',
        backs: 'Putting the last version back',
      },
      {
        title: 'Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl',
        from: 'Birgitta Böckeler, 2025',
        url: 'https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html',
        backs: 'What the term covers, and when it is too much',
      },
      {
        title: 'Balancing AI tensions',
        from: 'DORA, 2026',
        url: 'https://dora.dev/insights/balancing-ai-tensions/',
        backs: 'More shipped and more going wrong, and the case for small batches',
      },
    ],
  },
  gazetteer: { reviewed: '2026-12-29', sources: Object.values(GLOSSARY_SOURCES) },
} satisfies Partial<Record<SectionId, PlateRecord>>

/** A plate, or the gazetteer, with a review on record. */
export type ReviewedId = keyof typeof PLATE_RECORDS

/** "29 Dec 2026" */
export function formatReviewed(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(iso),
  )
}

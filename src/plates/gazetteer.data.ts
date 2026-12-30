import type { SectionId } from '@/plates/plates.config'
import type { GlossarySourceId } from '@/plates/sources.data'

/**
 * The gazetteer: every term the charts use, and the ones a reader meets just
 * past them. Each says where to go next: the plate that draws it, or, until one
 * does, a page from GLOSSARY_SOURCES. Groups run from the model outwards, and
 * terms are alphabetical inside them.
 */
export type GazetteerEntry = { term: string; definition: string } & (
  | { plate: Extract<SectionId, `plate-${string}`> }
  | { source: GlossarySourceId }
)

export interface GazetteerGroup {
  id: 'model' | 'context' | 'agents' | 'extensions' | 'workflows'
  label: string
  gloss: string
  entries: ReadonlyArray<GazetteerEntry>
}

export const GAZETTEER: ReadonlyArray<GazetteerGroup> = [
  {
    id: 'model',
    label: 'MODEL',
    gloss: 'What goes on inside the model as it writes.',
    entries: [
      {
        term: 'Attention',
        plate: 'plate-iv',
        definition: 'Weighing how each token relates to the ones before it.',
      },
      {
        term: 'Effort',
        plate: 'plate-iv',
        definition:
          'A setting for how much work a model puts in. Higher effort usually means more thinking and more tokens.',
      },
      {
        term: 'Embedding',
        plate: 'plate-iv',
        definition: 'A list of numbers that places a token, or a passage, by its meaning.',
      },
      {
        term: 'Logits',
        plate: 'plate-iv-detail',
        definition:
          'Raw scores for every token in the vocabulary, before they become probabilities.',
      },
      {
        term: 'Sampling',
        plate: 'plate-iv-detail',
        definition: 'Picking the next token at random, weighted by its probability.',
      },
      {
        term: 'Temperature',
        plate: 'plate-iv-detail',
        definition:
          'A dial on how adventurous sampling is. Low sticks to the likeliest tokens, high lets rarer ones in.',
      },
      {
        term: 'Thinking',
        plate: 'plate-iv',
        definition:
          'Tokens a model writes to work a problem out before it answers. Also called reasoning.',
      },
      {
        term: 'Token',
        plate: 'plate-iv',
        definition:
          'A piece of a word, a word or a symbol: the smallest unit a model reads and writes.',
      },
      {
        term: 'Top-p',
        plate: 'plate-iv-detail',
        definition:
          'Sampling from the likeliest tokens only: just enough of them for their probabilities to reach p. Also called nucleus sampling.',
      },
    ],
  },
  {
    id: 'context',
    label: 'CONTEXT',
    gloss: 'What the model can see, and how it gets there.',
    entries: [
      {
        term: 'Agentic search',
        plate: 'plate-iii',
        definition:
          'Letting the model look for itself: list, search, open a file, then decide where to look next.',
      },
      {
        term: 'AGENTS.md',
        plate: 'plate-ii',
        definition:
          'A README for agents: a project’s instructions, in an open format that many coding tools read. Claude Code also has CLAUDE.md.',
      },
      {
        term: 'Compaction',
        plate: 'plate-i',
        definition:
          'Summing up a conversation that is about to fill its window, so the work can go on in a shorter one.',
      },
      {
        term: 'Context engineering',
        source: 'contextEngineering',
        definition:
          'Deciding what goes into the window at each step, so the model sees what it needs and little else.',
      },
      {
        term: 'Context rot',
        plate: 'plate-i',
        definition: 'Recall getting less reliable as the window fills up.',
      },
      {
        term: 'Context window',
        plate: 'plate-i',
        definition: 'The span of tokens a model can hold in view at once.',
      },
      {
        term: 'Just-in-time retrieval',
        source: 'contextEngineering',
        definition:
          'Keeping only pointers, such as file paths and links, and loading what they point to when it is needed.',
      },
      {
        term: 'Memory',
        plate: 'plate-ii',
        definition: 'Notes an agent saves outside the window and reads back in a later session.',
      },
      {
        term: 'Prompt',
        plate: 'plate-iv',
        definition: 'The text a model is given, and carries on from.',
      },
      {
        term: 'Prompt caching',
        plate: 'plate-i',
        definition:
          'Reusing the work already done on the start of a prompt, so repeated text costs less and loads faster.',
      },
      {
        term: 'Reranking',
        source: 'contextualRetrieval',
        definition:
          'A second pass over search results that scores each one against the question and keeps the best.',
      },
      {
        term: 'Retrieval (RAG)',
        plate: 'plate-iii',
        definition:
          'Finding outside documents and putting them in the window before the model answers. RAG is short for retrieval-augmented generation.',
      },
      {
        term: 'System prompt',
        plate: 'plate-ii',
        definition:
          'The instructions that come before the conversation and set the model’s role and limits.',
      },
      {
        term: 'Vector store',
        plate: 'plate-iii',
        definition:
          'A library of passages indexed by meaning, not by words. Also called a vector database.',
      },
    ],
  },
  {
    id: 'agents',
    label: 'AGENTS',
    gloss: 'Models that act, and what keeps them on course.',
    entries: [
      {
        term: 'Agent',
        plate: 'plate-v',
        definition:
          'A model working in a loop: it picks a step, sees what happened, and picks again until the job is done.',
      },
      {
        term: 'Agent team',
        plate: 'plate-vi',
        definition:
          'Several agents with a shared task list that can message each other, instead of only reporting to a lead.',
      },
      {
        term: 'Checkpoint',
        source: 'checkpointing',
        definition:
          'A saved point to go back to when the work goes wrong. Claude Code makes one at each prompt you send.',
      },
      {
        term: 'Harness',
        plate: 'plate-v',
        definition:
          'The software around the model that runs its tools, asks for permission, checks the work and manages the window.',
      },
      {
        term: 'Human in the loop',
        plate: 'plate-v',
        definition: 'Having a person approve certain steps before the agent takes them.',
      },
      {
        term: 'Loop',
        plate: 'plate-vii',
        definition: 'Cycles of work, repeated until a stop condition is met.',
      },
      {
        term: 'Loop engineering',
        plate: 'plate-vii',
        definition:
          'Designing what starts a loop, what checks it and what stops it, instead of prompting each step.',
      },
      {
        term: 'Permission mode',
        plate: 'plate-v',
        definition:
          'A setting for what an agent may do without asking: plan only, accept edits, or ask each time.',
      },
      {
        term: 'Plan mode',
        plate: 'plate-xii',
        definition:
          'A setting that lets an agent look around and propose a plan, then holds it there until you say yes.',
      },
      {
        term: 'Session',
        plate: 'plate-vii',
        definition: 'One conversation with an agent, with a context window of its own.',
      },
      {
        term: 'Subagent',
        plate: 'plate-vi',
        definition:
          'An agent that another agent sends to do one job, in a window of its own. Only its findings come back.',
      },
      {
        term: 'Tool',
        plate: 'plate-v',
        definition:
          'Something an agent can ask the harness to do, such as open a file, run a command or search the web.',
      },
      {
        term: 'Turn',
        plate: 'plate-v',
        definition:
          'One lap of the agent’s loop: the model picks a step, the harness carries it out, and the result comes back.',
      },
      {
        term: 'Worktree',
        plate: 'plate-xii',
        definition:
          'A second set of a project’s files, on a branch of its own, so an agent can work without touching yours.',
      },
    ],
  },
  {
    id: 'extensions',
    label: 'EXTENSIONS',
    gloss: 'Ways to give an agent more to work with.',
    entries: [
      {
        term: 'A2A',
        plate: 'plate-ix',
        definition:
          'Agent2Agent, an open standard that lets agents from different makers find each other, talk and hand over tasks.',
      },
      {
        term: 'Hook',
        plate: 'plate-x',
        definition:
          'Your own code, run at a fixed point in an agent’s work, such as before a command or after an edit. It runs every time, whatever the model decides.',
      },
      {
        term: 'Marketplace',
        plate: 'plate-x',
        definition: 'A catalog of plugins. Add it once, then install from it by name.',
      },
      {
        term: 'MCP',
        plate: 'plate-ix',
        definition:
          'Model Context Protocol, an open standard for connecting AI apps to outside tools and data.',
      },
      {
        term: 'Plugin',
        plate: 'plate-x',
        definition:
          'Skills, hooks, MCP servers and more, packed together so you can install them as one. Agent Plugins is an open format for it.',
      },
      {
        term: 'Skill',
        plate: 'plate-x',
        definition:
          'A folder of instructions for one kind of task. An agent sees its name and description first, and loads the rest only when it fits.',
      },
      {
        term: 'Tool search',
        plate: 'plate-x',
        definition:
          'Loading a tool’s full description only when the agent looks for it, so hundreds of tools don’t crowd the window.',
      },
    ],
  },
  {
    id: 'workflows',
    label: 'WORKFLOWS',
    gloss: 'Ways to arrange many model calls, and to test the result.',
    entries: [
      {
        term: 'Dynamic workflow',
        plate: 'plate-xi',
        definition:
          'A script the model writes to run many subagents. The plan lives in the code, not in the model’s window.',
      },
      {
        term: 'Eval',
        source: 'evals',
        definition: 'A test for an AI system: give it a task, then grade what it did.',
      },
      {
        term: 'Evaluator-optimizer',
        plate: 'plate-viii',
        definition:
          'One model writes, another gives feedback, and they go round until it is good enough.',
      },
      {
        term: 'Fan-out',
        plate: 'plate-xi',
        definition:
          'Sending out many agents at once, one for each item, then gathering what they bring back.',
      },
      {
        term: 'Orchestration',
        plate: 'plate-xi',
        definition:
          'Deciding which agent runs next, and on what. A model can decide as it goes, or a script can settle it in advance.',
      },
      {
        term: 'Orchestrator-workers',
        plate: 'plate-viii',
        definition:
          'A lead model breaks the job into parts as it goes, hands them to workers and puts the results together.',
      },
      {
        term: 'Parallelization',
        plate: 'plate-viii',
        definition:
          'Doing parts of a job at the same time, or the same job several times over, then combining the results.',
      },
      {
        term: 'Prompt chaining',
        plate: 'plate-viii',
        definition:
          'Splitting a job into fixed steps, each working on the output of the one before.',
      },
      {
        term: 'Pull request',
        plate: 'plate-xii',
        definition:
          'A change put forward for others to read and test before it joins the main code.',
      },
      {
        term: 'Routing',
        plate: 'plate-viii',
        definition:
          'Sorting each request by kind and sending it to the prompt or model made for it.',
      },
      {
        term: 'Spec-driven development',
        plate: 'plate-xii',
        definition:
          'Writing out in detail what to build, then having agents build from that document.',
      },
    ],
  },
]

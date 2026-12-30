import type { Port } from '@/plates/homeChart'

/**
 * The suggested routes: five plates for each kind of reader, in the order the
 * atlas prints them, so a route can be walked by scrolling. Between them they
 * call at every plate. The code says "course" to keep these apart from the
 * routes drawn on the plates (`plotRoutes.ts`).
 */
export interface Course {
  id: 'new-to-ai' | 'building-agents' | 'claude-code'
  label: string
  /** What the reader will have learned, stop by stop. */
  note: string
  stops: ReadonlyArray<Port>
}

export const COURSES: ReadonlyArray<Course> = [
  {
    id: 'new-to-ai',
    label: 'NEW TO AI',
    note: 'What a model can see, how it looks things up, how it writes, what turns it into an agent, and one real job from start to finish.',
    stops: ['plate-i', 'plate-iii', 'plate-iv', 'plate-v', 'plate-xii'],
  },
  {
    id: 'building-agents',
    label: 'BUILDING AGENTS',
    note: 'The loop every agent runs, how to keep it going for hours, five simpler patterns to try first, how tools plug in, and a script that runs dozens at once.',
    stops: ['plate-v', 'plate-vii', 'plate-viii', 'plate-ix', 'plate-xi'],
  },
  {
    id: 'claude-code',
    label: 'WORKING WITH CLAUDE CODE',
    note: 'What fills the window, what it reads before you type, when to send a subagent, which add-ons to pick, and a change taken all the way to release.',
    stops: ['plate-i', 'plate-ii', 'plate-vi', 'plate-x', 'plate-xii'],
  },
]

/**
 * Plate I: how a working session fills a context window, turn by turn, until it
 * is compacted. Pure, so the plate only draws. Sizes are thousands of tokens.
 */

/** What is loaded before the first message. illustrative, not measured */
export const STANDING = 8
/** What one turn of work adds. illustrative, not measured */
export const TURN = { files: 14, talk: 4 } as const
/** What the older turns shrink to when compacted. illustrative, not measured */
export const SUMMARY = 4

/** The plate's turn dial runs from 0 to here. */
export const MAX_TURNS = 60

/**
 * Where Claude Code compacts a million-token window: near 400K unless told
 * otherwise, or near the full window. Published figures (see sources.data.ts).
 */
export const COMPACTION_MARKS = { '400K': 367, '1M': 967 } as const
export type CompactionSetting = keyof typeof COMPACTION_MARKS

/** The 200K window's mark, assuming the same 33K margin. */
export const SMALL_MARK = 167

export interface WindowState {
  /** Instructions and tools: always there. */
  standing: number
  /** The summary that stands in for compacted turns. */
  summary: number
  /** Files and tool results since the last compaction. */
  files: number
  /** Messages and replies since the last compaction. */
  talk: number
  used: number
  compactions: number
}

/** The window after `turns` turns, compacting rather than passing `mark`. */
export function sessionAfter(turns: number, mark: number): WindowState {
  let summary = 0
  let files = 0
  let talk = 0
  let compactions = 0
  for (let turn = 0; turn < turns; turn += 1) {
    if (STANDING + summary + files + talk + TURN.files + TURN.talk > mark) {
      summary = SUMMARY
      files = 0
      talk = 0
      compactions += 1
    }
    files += TURN.files
    talk += TURN.talk
  }
  return {
    standing: STANDING,
    summary,
    files,
    talk,
    used: STANDING + summary + files + talk,
    compactions,
  }
}

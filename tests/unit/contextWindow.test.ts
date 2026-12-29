import { describe, expect, it } from 'vitest'
import {
  COMPACTION_MARKS,
  MAX_TURNS,
  SMALL_MARK,
  STANDING,
  SUMMARY,
  TURN,
  sessionAfter,
} from '@/plates/contextWindow'

const MARKS = [COMPACTION_MARKS['400K'], COMPACTION_MARKS['1M'], SMALL_MARK]
const TURNS = Array.from({ length: MAX_TURNS + 1 }, (_, turn) => turn)

/** The turns on which a session with this mark compacts. */
const compactsOn = (mark: number) =>
  TURNS.filter(
    (turn) =>
      turn > 0 && sessionAfter(turn, mark).compactions > sessionAfter(turn - 1, mark).compactions,
  )

describe('sessionAfter', () => {
  it('opens with only the standing instructions', () => {
    expect(sessionAfter(0, SMALL_MARK)).toEqual({
      standing: STANDING,
      summary: 0,
      files: 0,
      talk: 0,
      used: STANDING,
      compactions: 0,
    })
  })

  it('adds one turn of files and talk at a time', () => {
    const { files, talk, used } = sessionAfter(3, SMALL_MARK)
    expect([files, talk]).toEqual([3 * TURN.files, 3 * TURN.talk])
    expect(used).toBe(STANDING + files + talk)
  })

  it('never passes its mark, and always counts every part', () => {
    for (const mark of MARKS) {
      for (const turn of TURNS) {
        const state = sessionAfter(turn, mark)
        expect(state.used).toBeLessThanOrEqual(mark)
        expect(state.used).toBe(state.standing + state.summary + state.files + state.talk)
      }
    }
  })

  it('compacts instead of passing the mark, later in a bigger window', () => {
    expect(compactsOn(COMPACTION_MARKS['400K'])).toEqual([20, 39, 58])
    expect(compactsOn(COMPACTION_MARKS['1M'])).toEqual([54])
    expect(compactsOn(SMALL_MARK)[0]).toBe(9)
  })

  it('keeps the instructions and a summary, and only the newest turn, after compacting', () => {
    expect(sessionAfter(20, COMPACTION_MARKS['400K'])).toEqual({
      standing: STANDING,
      summary: SUMMARY,
      files: TURN.files,
      talk: TURN.talk,
      used: STANDING + SUMMARY + TURN.files + TURN.talk,
      compactions: 1,
    })
  })
})

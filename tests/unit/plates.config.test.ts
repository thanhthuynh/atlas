import { describe, expect, it } from 'vitest'
import {
  EXTENT,
  RAIL_GROUP_CAPTIONS,
  SECTION_IDS,
  SECTIONS,
  VOLUME_DIVIDERS,
  plateNumeral,
} from '@/plates/plates.config'

const PLATES = SECTIONS.filter(({ id }) => id.startsWith('plate-'))

describe('plates.config', () => {
  it('describes every section once, in scroll order', () => {
    expect(SECTIONS.map(({ id }) => id)).toEqual([...SECTION_IDS])
  })

  it('writes the same numeral on the rail, in the title and in the id', () => {
    for (const { id, title } of PLATES) {
      if (id === 'plate-iv-detail') continue
      expect(title).toMatch(new RegExp(`^Plate ${plateNumeral(id)} —`))
      expect(id).toBe(`plate-${plateNumeral(id).toLowerCase()}`)
    }
    expect(plateNumeral('plate-iv-detail')).toBe('IV·D')
  })

  it('knows how far the atlas runs', () => {
    const last = PLATES[PLATES.length - 1]
    expect(EXTENT.plates).toBe(plateNumeral(last.id))
    const volumes = Object.values(RAIL_GROUP_CAPTIONS).filter((name) => name.startsWith('VOLUME'))
    expect(volumes[volumes.length - 1]).toBe(`VOLUME ${EXTENT.volumes}`)
  })

  it('opens each volume with a divider before its first plate', () => {
    for (const { before, label } of VOLUME_DIVIDERS) {
      const index = SECTION_IDS.indexOf(before)
      const { railGroup } = SECTIONS[index]
      expect(SECTIONS[index - 1].railGroup).not.toBe(railGroup)
      if (railGroup !== null && railGroup !== 'reference') {
        expect(label.split(' · ')[0]).toBe(RAIL_GROUP_CAPTIONS[railGroup])
      }
    }
  })
})

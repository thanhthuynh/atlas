import { describe, expect, it } from 'vitest'
import { PLATE_RECORDS, formatReviewed, type PlateRecord } from '@/plates/sources.data'

const RECORDS = Object.entries(PLATE_RECORDS) as Array<[string, PlateRecord]>

describe('PLATE_RECORDS', () => {
  it.each(RECORDS)('%s has a real review date that is not in the future', (_, record) => {
    expect(new Date(record.reviewed).toISOString().slice(0, 10)).toBe(record.reviewed)
    expect(Date.parse(record.reviewed)).toBeLessThanOrEqual(Date.now())
  })

  it.each(RECORDS)('%s lists each source once, over https, with what it backs', (_, record) => {
    expect(record.sources.length).toBeGreaterThan(0)
    const urls = record.sources.map((source) => source.url)
    expect(new Set(urls).size).toBe(urls.length)
    for (const source of record.sources) {
      expect(new URL(source.url).protocol).toBe('https:')
      for (const text of [source.title, source.from, source.backs]) expect(text).not.toBe('')
    }
  })

  it('writes review dates day first, whatever the reader’s time zone', () => {
    expect(formatReviewed('2026-12-29')).toBe('29 Dec 2026')
  })
})

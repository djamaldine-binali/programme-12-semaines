import { describe, expect, it } from 'vitest'
import { lastPeriodStart, periodJustStarted, periodStarts } from './cycle'

const cycle = (healthDays: string[], manualStarts: string[] = []) => ({
  healthDays,
  manualStarts,
  syncedAt: null,
  sentAt: null,
})

describe('periodStarts', () => {
  it('keeps the first day of each period', () => {
    const days = ['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-30', '2026-12-01']
    expect(periodStarts(cycle(days))).toEqual(['2026-11-02', '2026-11-30'])
  })

  it('treats a short gap as the same period', () => {
    expect(periodStarts(cycle(['2026-11-02', '2026-11-05', '2026-11-06']))).toEqual(['2026-11-02'])
    expect(periodStarts(cycle(['2026-11-02', '2026-11-06']))).toEqual(['2026-11-02', '2026-11-06'])
  })

  it('reads days in any order, with duplicates', () => {
    expect(periodStarts(cycle(['2026-12-01', '2026-11-30', '2026-11-30']))).toEqual(['2026-11-30'])
  })

  it('adds a start noted by hand unless Health already has that period', () => {
    expect(periodStarts(cycle(['2026-11-30', '2026-12-01'], ['2026-12-01', '2026-12-28']))).toEqual([
      '2026-11-30',
      '2026-12-28',
    ])
  })
})

describe('manual starts', () => {
  it('keeps only the first of two starts noted a day apart', () => {
    expect(periodStarts(cycle([], ['2026-12-07', '2026-12-08']))).toEqual(['2026-12-07'])
  })

  it('tells when a period began in the last few days', () => {
    expect(periodJustStarted(cycle([], ['2026-12-07']), '2026-12-08')).toBe(true)
    expect(periodJustStarted(cycle([], ['2026-12-07']), '2026-12-12')).toBe(false)
    expect(periodJustStarted(cycle([]), '2026-12-08')).toBe(false)
  })
})

describe('lastPeriodStart', () => {
  it('returns the latest start up to today', () => {
    expect(lastPeriodStart(cycle(['2026-11-02', '2026-11-30']), '2026-12-07')).toBe('2026-11-30')
    expect(lastPeriodStart(cycle(['2026-11-02', '2026-11-30']), '2026-11-15')).toBe('2026-11-02')
  })

  it('returns null without any data', () => {
    expect(lastPeriodStart(cycle([]), '2026-12-07')).toBeNull()
  })
})

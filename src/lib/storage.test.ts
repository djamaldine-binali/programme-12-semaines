import { describe, expect, it } from 'vitest'
import { defaultState, parseState } from './storage'

describe('parseState', () => {
  it('reads back a saved state', () => {
    const state = {
      ...defaultState,
      startDate: '2027-01-04',
      log: [{ day: '2027-01-05', kind: 'course', feeling: 'dur', finishedAt: '2027-01-05T18:40:00.000Z' }],
      runShift: 1,
    }
    expect(parseState(JSON.stringify(state))).toEqual(state)
  })

  it('rejects files that are not a progress file', () => {
    expect(parseState('not json')).toBeNull()
    expect(parseState('{"version":3}')).toBeNull()
    expect(parseState('[]')).toBeNull()
  })

  it('drops invalid entries and falls back to default settings', () => {
    const parsed = parseState(
      JSON.stringify({
        version: 2,
        startDate: 'lundi',
        settings: { restSeconds: 45, sound: false },
        log: [{ day: '2027-01-05', kind: 'yoga', finishedAt: '' }],
        runShift: -2,
      }),
    )
    expect(parsed).toEqual({ ...defaultState, settings: { ...defaultState.settings, sound: false } })
  })

  it('keeps the meal servings, and reads older files without it as one person', () => {
    const saved = (servings: unknown) =>
      parseState(JSON.stringify({ version: 2, startDate: null, settings: { servings }, log: [], runShift: 0 }))
    expect(saved(2)?.settings.servings).toBe(2)
    expect(saved(undefined)?.settings.servings).toBe(1)
    expect(saved(3)?.settings.servings).toBe(1)
  })

  it('keeps valid weekly check-ins and drops broken ones', () => {
    const valid = { week: 2, day: '2027-01-10', energy: 1, hunger: 2, sleep: 3, sessions: 1, recovery: 2 }
    const parsed = parseState(
      JSON.stringify({ version: 2, startDate: null, log: [], runShift: 0, checkIns: [valid, { ...valid, energy: 7 }] }),
    )
    expect(parsed?.checkIns).toEqual([valid])
    expect(parseState(JSON.stringify({ version: 2, log: [] }))?.checkIns).toEqual([])
  })

  it('keeps valid cycle days and reads older files without any', () => {
    const parsed = parseState(
      JSON.stringify({
        version: 2,
        log: [],
        cycle: {
          healthDays: ['2026-11-30', '2026-02-30', 12],
          manualStarts: ['2026-12-28'],
          syncedAt: 'x',
          sentAt: '2026-12-07T21:00:04.000Z',
        },
      }),
    )
    expect(parsed?.cycle).toEqual({
      healthDays: ['2026-11-30'],
      manualStarts: ['2026-12-28'],
      syncedAt: null,
      sentAt: '2026-12-07T21:00:04.000Z',
    })
    expect(parseState(JSON.stringify({ version: 2, log: [] }))?.cycle).toEqual(defaultState.cycle)
  })

  it('rejects impossible dates and a start date that is not a Monday', () => {
    const parsed = parseState(
      JSON.stringify({
        version: 2,
        startDate: '2027-01-05',
        log: [
          { day: '2026-13-01', kind: 'course', finishedAt: 'x' },
          { day: '2027-02-30', kind: 'course', finishedAt: 'y' },
        ],
      }),
    )
    expect(parsed).toMatchObject({ startDate: null, log: [] })
  })

  it('starts a version 1 file over, keeping only the settings and the cycle', () => {
    const settings = { restSeconds: 90, sound: false, vibration: true, theme: 'dark', servings: 2 }
    const cycle = { healthDays: ['2026-11-30'], manualStarts: ['2026-12-28'], syncedAt: null, sentAt: null }
    const parsed = parseState(
      JSON.stringify({
        version: 1,
        startDate: '2026-11-23',
        settings,
        log: [{ day: '2026-11-24', kind: 'renfo_A', feeling: 'ok', finishedAt: '2026-11-24T18:00:00.000Z' }],
        runShift: 2,
        checkIns: [{ week: 1, day: '2026-11-29', energy: 1, hunger: 2, sleep: 3, sessions: 1, recovery: 2 }],
        cycle,
      }),
    )
    expect(parsed).toEqual({ ...defaultState, version: 2, settings, cycle })
  })
})

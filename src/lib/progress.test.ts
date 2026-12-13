import { describe, expect, it } from 'vitest'
import { activityInfo } from './activities'
import { addDays, weekPlan } from './schedule'
import { describeCompleteWeeks, plannedDaysDone, startedWeeks, weekProgress } from './progress'
import type { LogEntry, SessionKind } from './storage'

const START = '2027-01-04'

function entry(dayOffset: number, kind: SessionKind): LogEntry {
  return { day: addDays(START, dayOffset), kind, finishedAt: `${addDays(START, dayOffset)}T18:00:00.000Z` }
}

const fullWeek = [
  entry(0, 'renfo_bas'),
  entry(1, 'course'),
  entry(2, 'renfo_haut'),
  entry(3, 'posture'),
  entry(4, 'circuit'),
  entry(5, 'course_facile'),
  entry(6, 'marche_longue'),
]

describe('weekProgress', () => {
  it('counts a week complete with the three strength sessions and the two runs', () => {
    expect(weekProgress(START, 1, fullWeek)).toMatchObject({ mainSessionsDone: 5, complete: true })
  })

  it('does not count walks, posture, stretching or extra sessions towards the five', () => {
    const log = [
      entry(0, 'renfo_bas'),
      entry(1, 'course'),
      entry(2, 'course'),
      entry(3, 'course_facile'),
      entry(3, 'posture'),
      entry(4, 'circuit'),
      entry(6, 'marche_longue'),
      entry(6, 'etirements'),
    ]
    expect(weekProgress(START, 1, log)).toMatchObject({ mainSessionsDone: 4, complete: false })
  })

  it('waits for both runs, the easy Saturday run included', () => {
    const withoutSaturday = fullWeek.filter((done) => done.kind !== 'course_facile')
    expect(weekProgress(START, 1, withoutSaturday)).toMatchObject({ mainSessionsDone: 4, complete: false })
  })

  it('waits for the three strength sessions, whatever days they were done', () => {
    const weekend = [entry(1, 'course'), entry(5, 'course_facile'), entry(6, 'renfo_bas'), entry(6, 'renfo_haut')]
    expect(weekProgress(START, 1, weekend).complete).toBe(false)
    expect(weekProgress(START, 1, [...weekend, entry(6, 'circuit')]).complete).toBe(true)
  })

  it('only looks at the days of that week', () => {
    expect(weekProgress(START, 2, fullWeek).mainSessionsDone).toBe(0)
  })
})

describe('startedWeeks', () => {
  it('lists started weeks, most recent first', () => {
    expect(startedWeeks(START, addDays(START, 9), []).map((week) => week.week)).toEqual([2, 1])
    expect(startedWeeks(START, '2026-12-30', [])).toEqual([])
  })

  it('stops at week 12', () => {
    expect(startedWeeks(START, addDays(START, 200), [])).toHaveLength(12)
  })
})

describe('plannedDaysDone', () => {
  const week1: SessionKind[] = [
    'renfo_bas',
    'course',
    'renfo_haut',
    'posture',
    'circuit',
    'course_facile',
    'marche_longue',
  ]

  it("ticks Saturday when Saturday's session was done on Monday", () => {
    const done = plannedDaysDone(START, 1, week1, [entry(0, 'course_facile')])
    expect(done).toEqual([false, false, false, false, false, true, false])
  })

  it('gives a repeated session to the first planned day first', () => {
    const done = plannedDaysDone(START, 1, [...week1.slice(0, 6), 'course'], [entry(3, 'course')])
    expect(done).toEqual([false, true, false, false, false, false, false])
  })

  it('ticks every day of the week plan once each session of the week was done', () => {
    const planned = weekPlan().map((activity) => activityInfo(activity, 1, 0).kind)
    expect(plannedDaysDone(START, 1, planned, fullWeek)).toEqual(Array(7).fill(true))
  })

  it('ignores sessions from another week', () => {
    expect(plannedDaysDone(START, 1, week1, [entry(7, 'course')]).some(Boolean)).toBe(false)
  })
})

describe('describeCompleteWeeks', () => {
  it('counts only the complete weeks, with the right plural', () => {
    const today = addDays(START, 15)
    expect(describeCompleteWeeks(startedWeeks(START, today, []))).toBe('0 semaine complète sur 12')
    expect(describeCompleteWeeks(startedWeeks(START, today, fullWeek))).toBe('1 semaine complète sur 12')
    const twoWeeks = [...fullWeek, ...fullWeek.map((logged) => ({ ...logged, day: addDays(logged.day, 7) }))]
    expect(describeCompleteWeeks(startedWeeks(START, today, twoWeeks))).toBe('2 semaines complètes sur 12')
  })

  it('says 0 before any week and 12 when every week is complete', () => {
    expect(describeCompleteWeeks([])).toBe('0 semaine complète sur 12')
    const everyWeek = Array.from({ length: 12 }, (_, index) =>
      fullWeek.map((logged) => ({ ...logged, day: addDays(logged.day, 7 * index) })),
    ).flat()
    const afterTheEnd = addDays(START, 7 * 13)
    expect(describeCompleteWeeks(startedWeeks(START, afterTheEnd, everyWeek))).toBe('12 semaines complètes sur 12')
  })
})

import { daysBetween, type DayKey } from './schedule'
import type { CycleData } from './storage'

// Health can skip a light day in the middle of a period: up to two days without bleeding still count as
// the same period, a longer gap starts a new one.
const MAX_GAP_DAYS = 3

/** First day of each period, oldest first. */
export function periodStarts(cycle: CycleData): DayKey[] {
  const days = [...new Set(cycle.healthDays)].sort()
  const fromHealth = days.filter((day, index) => index === 0 || daysBetween(days[index - 1], day) > MAX_GAP_DAYS)
  // A start noted by hand is ignored when Health already has a period around that day.
  const manual = cycle.manualStarts.filter((start) =>
    days.every((day) => Math.abs(daysBetween(day, start)) > MAX_GAP_DAYS),
  )
  const starts: DayKey[] = []
  for (const start of [...fromHealth, ...manual].sort()) {
    const previous = starts.at(-1)
    if (!previous || daysBetween(previous, start) > MAX_GAP_DAYS) starts.push(start)
  }
  return starts
}

export function lastPeriodStart(cycle: CycleData, today: DayKey): DayKey | null {
  const past = periodStarts(cycle).filter((start) => start <= today)
  return past.at(-1) ?? null
}

/** A period that began in the last few days is still the current one: no new start to note. */
export function periodJustStarted(cycle: CycleData, today: DayKey): boolean {
  const last = lastPeriodStart(cycle, today)
  return last !== null && daysBetween(last, today) <= MAX_GAP_DAYS
}

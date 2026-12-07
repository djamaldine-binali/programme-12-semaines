// Kept free of Deno and npm imports so that Vitest can test it (reminder.test.ts).

const WINDOW_START = 9 * 60
const WINDOW_END = 21 * 60
const GLASS_ML = 250
// Same default as the app, for a phone that has not sent its water yet.
const DEFAULT_GOAL_ML = 2000
const MIN_GAP = 45
const MAX_GAP = 150
// pg_cron calls every 15 minutes, a few seconds late: without this slack a reminder due at 12:00 would wait until 12:15.
// Counted from the last reminder only, so that a reminder never comes sooner than 45 minutes after a glass.
const SLACK = 2
// A phone clock a few minutes ahead is common; further ahead, the time of a glass cannot be trusted.
const CLOCK_AHEAD = 5

/** The columns of push_subscriptions that decide a reminder. */
export interface ReminderRow {
  timezone: string
  water_day: string | null
  water_ml: number | null
  water_goal_ml: number | null
  last_drink_at: string | null
  last_reminder_at: string | null
}

function localClock(timezone: string, now: Date): { day: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((found) => found.type === type)!.value
  return {
    day: `${part('year')}-${part('month')}-${part('day')}`,
    minutes: Number(part('hour')) * 60 + Number(part('minute')),
  }
}

function minutesSince(at: string, now: Date): number {
  return (now.getTime() - Date.parse(at)) / 60_000
}

/** water-status refuses a glass further in the future than a phone clock running a little ahead. */
export function drinkTimeAccepted(at: string, now: Date): boolean {
  return minutesSince(at, now) >= -CLOCK_AHEAD
}

function minutesSinceDrink(at: string | null, now: Date): number {
  if (at === null || !drinkTimeAccepted(at, now)) return Infinity
  // Slightly in the future: a phone clock ahead, the glass was drunk just now.
  return Math.max(0, minutesSince(at, now))
}

/**
 * Between 9 am and 9 pm in her time zone, until the goal is reached: the time left until 9 pm is shared
 * between the glasses left, 45 min to 2 h 30 apart, counted from the last glass or reminder.
 */
export function reminderDue(row: ReminderRow, now: Date): boolean {
  const { day, minutes } = localClock(row.timezone, now)
  if (minutes < WINDOW_START || minutes >= WINDOW_END) return false

  // The phone sends the water of its own day: yesterday's amount means nothing drunk yet today.
  const drunkMl = row.water_day === day ? (row.water_ml ?? 0) : 0
  const glassesLeft = Math.ceil(((row.water_goal_ml ?? DEFAULT_GOAL_ML) - drunkMl) / GLASS_ML)
  if (glassesLeft <= 0) return false

  // A phone that never sent its water runs an older version of the app: the slowest pace, not "nothing drunk".
  const gap =
    row.water_day === null ? MAX_GAP : Math.min(MAX_GAP, Math.max(MIN_GAP, (WINDOW_END - minutes) / glassesLeft))
  // Nothing before 9 am counts: the morning's first reminder comes one gap after the window opens.
  const sinceGlass = Math.min(minutes - WINDOW_START, minutesSinceDrink(row.last_drink_at, now))
  const sinceReminder = row.last_reminder_at === null ? Infinity : minutesSince(row.last_reminder_at, now)
  return sinceGlass >= gap && sinceReminder >= gap - SLACK
}

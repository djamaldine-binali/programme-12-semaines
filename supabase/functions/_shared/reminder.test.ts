import { describe, expect, it } from 'vitest'
import { reminderDue, type ReminderRow } from './reminder.ts'

const fresh: ReminderRow = {
  timezone: 'Europe/Paris',
  water_day: null,
  water_ml: null,
  water_goal_ml: null,
  last_drink_at: null,
  last_reminder_at: null,
}

// Monday 4 January 2027 in Paris (UTC+1).
const paris = (time: string) => new Date(`2027-01-04T${time}:00+01:00`)
const minutesBefore = (date: Date, minutes: number) => new Date(date.getTime() - minutes * 60_000).toISOString()

function row(changes: Partial<ReminderRow>): ReminderRow {
  return { ...fresh, ...changes }
}

describe('reminderDue', () => {
  it('stays quiet before 9 am and from 9 pm', () => {
    expect(reminderDue(fresh, paris('08:45'))).toBe(false)
    expect(reminderDue(fresh, paris('21:00'))).toBe(false)
    expect(reminderDue(fresh, paris('23:30'))).toBe(false)
  })

  it('sends the first reminder one gap after 9 am when nothing is logged', () => {
    // 8 glasses left at 10 am: 11 hours / 8 is about 82 minutes, only 60 have passed.
    expect(reminderDue(fresh, paris('10:00'))).toBe(false)
    expect(reminderDue(fresh, paris('10:30'))).toBe(true)
  })

  it('counts from the last glass or the last reminder, whichever is later', () => {
    const now = paris('15:00')
    // 1 L of 2 L: 4 glasses in 6 hours, one every 90 minutes.
    const halfway = { water_day: '2027-01-04', water_ml: 1000, water_goal_ml: 2000 }
    expect(reminderDue(row({ ...halfway, last_drink_at: minutesBefore(now, 95) }), now)).toBe(true)
    expect(reminderDue(row({ ...halfway, last_drink_at: minutesBefore(now, 60) }), now)).toBe(false)
    expect(
      reminderDue(
        row({ ...halfway, last_drink_at: minutesBefore(now, 120), last_reminder_at: minutesBefore(now, 30) }),
        now,
      ),
    ).toBe(false)
  })

  it('allows the cron a couple of minutes of delay', () => {
    const now = paris('15:00')
    const halfway = { water_day: '2027-01-04', water_ml: 1000, water_goal_ml: 2000 }
    expect(reminderDue(row({ ...halfway, last_reminder_at: minutesBefore(now, 89) }), now)).toBe(true)
    expect(reminderDue(row({ ...halfway, last_reminder_at: minutesBefore(now, 85) }), now)).toBe(false)
  })

  it('never reminds more often than every 45 minutes', () => {
    // 8 glasses left at 7 pm would mean one every 15 minutes.
    const now = paris('19:00')
    expect(reminderDue(row({ last_reminder_at: minutesBefore(now, 30) }), now)).toBe(false)
    expect(reminderDue(row({ last_reminder_at: minutesBefore(now, 45) }), now)).toBe(true)
  })

  it('never waits more than 2 h 30', () => {
    // One glass left at 2 pm would mean waiting until 9 pm.
    const now = paris('14:00')
    const almost = { water_day: '2027-01-04', water_ml: 1750, water_goal_ml: 2000 }
    expect(reminderDue(row({ ...almost, last_drink_at: minutesBefore(now, 120) }), now)).toBe(false)
    expect(reminderDue(row({ ...almost, last_drink_at: minutesBefore(now, 150) }), now)).toBe(true)
  })

  it('stops once the goal of the day is reached', () => {
    const now = paris('15:00')
    const done = { water_day: '2027-01-04', water_goal_ml: 1500, last_drink_at: minutesBefore(now, 300) }
    expect(reminderDue(row({ ...done, water_ml: 1500 }), now)).toBe(false)
    expect(reminderDue(row({ ...done, water_ml: 1750 }), now)).toBe(false)
    expect(reminderDue(row({ ...done, water_ml: 1250 }), now)).toBe(true)
  })

  it('starts again from zero on a new day, whatever was drunk the day before', () => {
    const now = paris('11:00')
    const yesterday = {
      water_day: '2027-01-03',
      water_ml: 2000,
      water_goal_ml: 2000,
      last_drink_at: '2027-01-03T19:00:00.000Z',
    }
    expect(reminderDue(row(yesterday), now)).toBe(true)
    // Yesterday's last glass does not push back this morning's first reminder.
    expect(reminderDue(row(yesterday), paris('10:00'))).toBe(false)
  })

  it('reads the hours and the day in her time zone', () => {
    const newYork = { timezone: 'America/New_York' }
    // 2:30 pm in Paris is 8:30 am in New York.
    expect(reminderDue(row(newYork), paris('14:30'))).toBe(false)
    expect(reminderDue(fresh, paris('14:30'))).toBe(true)
    // 8 pm on 4 January in New York is already 5 January in UTC: the goal of the 4th still counts.
    const evening = new Date('2027-01-05T01:00:00Z')
    expect(reminderDue(row({ ...newYork, water_day: '2027-01-04', water_ml: 2000 }), evening)).toBe(false)
  })

  it('keeps the window on the clock on the day it changes to summer time', () => {
    // 28 March 2027: Paris moves to UTC+2 at 2 am.
    expect(reminderDue(fresh, new Date('2027-03-28T08:00:00Z'))).toBe(false)
    expect(reminderDue(fresh, new Date('2027-03-28T08:30:00Z'))).toBe(true)
    expect(reminderDue(fresh, new Date('2027-03-28T06:45:00Z'))).toBe(false)
  })
})

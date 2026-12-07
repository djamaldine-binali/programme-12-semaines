import { describe, expect, it } from 'vitest'
import { drinkTimeAccepted, reminderDue, type ReminderRow } from './reminder.ts'

// Nothing drunk yet on Monday 4 January 2027, as the phone said when the app opened.
const fresh: ReminderRow = {
  timezone: 'Europe/Paris',
  water_day: '2027-01-04',
  water_ml: 0,
  water_goal_ml: 2000,
  last_drink_at: null,
  last_reminder_at: null,
}

// Monday 4 January 2027 in Paris (UTC+1).
const paris = (time: string) => new Date(`2027-01-04T${time}:00+01:00`)
const minutesBefore = (date: Date, minutes: number) => new Date(date.getTime() - minutes * 60_000).toISOString()
const minutesAfter = (date: Date, minutes: number) => minutesBefore(date, -minutes)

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

  it('gives no slack after a glass, so never less than 45 minutes after one', () => {
    const halfway = { water_day: '2027-01-04', water_ml: 1000, water_goal_ml: 2000 }
    expect(reminderDue(row({ ...halfway, last_drink_at: minutesBefore(paris('15:00'), 89) }), paris('15:00'))).toBe(
      false,
    )
    // 8 glasses left at 7 pm: the 45-minute floor.
    const evening = paris('19:00')
    expect(reminderDue(row({ last_drink_at: minutesBefore(evening, 44) }), evening)).toBe(false)
    expect(reminderDue(row({ last_drink_at: minutesBefore(evening, 45) }), evening)).toBe(true)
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
    const newYork = { timezone: 'America/New_York', water_day: '2027-01-03' }
    // 2:30 pm in Paris is 8:30 am in New York.
    expect(reminderDue(row(newYork), paris('14:30'))).toBe(false)
    expect(reminderDue(fresh, paris('14:30'))).toBe(true)
    // 8 pm on 4 January in New York is already 5 January in UTC: the goal of the 4th still counts.
    const evening = new Date('2027-01-05T01:00:00Z')
    expect(reminderDue(row({ ...newYork, water_day: '2027-01-04', water_ml: 2000 }), evening)).toBe(false)
  })

  it('keeps the window on the clock on the day it changes to summer time', () => {
    // 28 March 2027: Paris moves to UTC+2 at 2 am.
    const sunday = row({ water_day: '2027-03-28' })
    expect(reminderDue(sunday, new Date('2027-03-28T08:00:00Z'))).toBe(false)
    expect(reminderDue(sunday, new Date('2027-03-28T08:30:00Z'))).toBe(true)
    expect(reminderDue(sunday, new Date('2027-03-28T06:45:00Z'))).toBe(false)
  })

  it('reminds a phone that never sent its water every 2 h 30', () => {
    const older = row({ water_day: null, water_ml: null, water_goal_ml: null })
    expect(reminderDue(older, paris('10:30'))).toBe(false)
    expect(reminderDue(older, paris('11:30'))).toBe(true)
    const now = paris('16:00')
    expect(reminderDue({ ...older, last_reminder_at: minutesBefore(now, 120) }, now)).toBe(false)
    expect(reminderDue({ ...older, last_reminder_at: minutesBefore(now, 150) }, now)).toBe(true)
  })

  it('keeps the window on the clock on the day it changes back to winter time', () => {
    // 31 October 2027: Paris moves back to UTC+1 at 3 am, so 8:30 UTC is 9:30, not 10:30.
    expect(reminderDue(fresh, new Date('2027-10-31T07:45:00Z'))).toBe(false)
    expect(reminderDue(fresh, new Date('2027-10-31T08:30:00Z'))).toBe(false)
    expect(reminderDue(fresh, new Date('2027-10-31T09:30:00Z'))).toBe(true)
    expect(reminderDue(fresh, new Date('2027-10-31T20:00:00Z'))).toBe(false)
  })

  it('handles a time zone with a half-hour offset', () => {
    const kolkata = { timezone: 'Asia/Kolkata' }
    // 3:29 UTC is 8:59 in India, 5:00 UTC is 10:30.
    expect(reminderDue(row(kolkata), new Date('2027-01-04T03:29:00Z'))).toBe(false)
    expect(reminderDue(row(kolkata), new Date('2027-01-04T05:00:00Z'))).toBe(true)
  })

  it('reads the day in a time zone already on the next day', () => {
    // 22:00 UTC on 4 January is 11 am on 5 January in Auckland.
    const now = new Date('2027-01-04T22:00:00Z')
    const auckland = { timezone: 'Pacific/Auckland', water_ml: 2000, water_goal_ml: 2000 }
    expect(reminderDue(row({ ...auckland, water_day: '2027-01-05' }), now)).toBe(false)
    expect(reminderDue(row({ ...auckland, water_day: '2027-01-04' }), now)).toBe(true)
  })

  it('stops when she lowers the goal below what she drank', () => {
    const now = paris('15:00')
    const drank = { water_day: '2027-01-04', water_ml: 1750, last_drink_at: minutesBefore(now, 200) }
    expect(reminderDue(row({ ...drank, water_goal_ml: 2500 }), now)).toBe(true)
    expect(reminderDue(row({ ...drank, water_goal_ml: 1500 }), now)).toBe(false)
  })

  it('starts again when she raises the goal after reaching it', () => {
    const now = paris('15:00')
    // 1.5 L drunk, goal raised to 2.5 L: 4 glasses in 6 hours, one every 90 minutes from the last glass.
    const raised = { water_day: '2027-01-04', water_ml: 1500, water_goal_ml: 2500 }
    expect(reminderDue(row({ ...raised, water_goal_ml: 1500, last_drink_at: minutesBefore(now, 100) }), now)).toBe(
      false,
    )
    expect(reminderDue(row({ ...raised, last_drink_at: minutesBefore(now, 100) }), now)).toBe(true)
    expect(reminderDue(row({ ...raised, last_drink_at: minutesBefore(now, 60) }), now)).toBe(false)
  })

  it('keeps one more glass to go for a goal that is not a whole number of glasses', () => {
    const now = paris('15:00')
    const almost = {
      water_day: '2027-01-04',
      water_ml: 1500,
      water_goal_ml: 1600,
      last_drink_at: minutesBefore(now, 150),
    }
    expect(reminderDue(row(almost), now)).toBe(true)
  })

  it('stays quiet all day once far above the goal, with the default goal too', () => {
    const plenty = {
      water_day: '2027-01-04',
      water_ml: 20_000,
      water_goal_ml: 2000,
      last_drink_at: '2027-01-04T08:00:00Z',
    }
    for (const time of ['09:30', '12:00', '15:00', '20:45']) {
      expect(reminderDue(row(plenty), paris(time))).toBe(false)
      expect(reminderDue(row({ ...plenty, water_ml: 2000, water_goal_ml: null }), paris(time))).toBe(false)
    }
  })

  it('does not send again right after a reminder, even late and far behind', () => {
    const now = paris('20:30')
    expect(reminderDue(row({ last_reminder_at: minutesBefore(now, 1) }), now)).toBe(false)
    expect(reminderDue(row({ last_reminder_at: minutesBefore(now, 15) }), now)).toBe(false)
  })

  it("does not let yesterday evening's reminder delay the morning", () => {
    const yesterdayEvening = { last_reminder_at: '2027-01-03T19:45:00.000Z' }
    expect(reminderDue(row(yesterdayEvening), paris('10:30'))).toBe(true)
  })

  it('stays quiet from 9 pm and before 9 am even long after the last glass', () => {
    const behind = { water_day: '2027-01-04', water_ml: 250, last_drink_at: '2027-01-04T07:00:00.000Z' }
    expect(reminderDue(row(behind), paris('20:59'))).toBe(true)
    expect(reminderDue(row(behind), paris('21:00'))).toBe(false)
    expect(reminderDue(row(behind), paris('21:14'))).toBe(false)
    expect(reminderDue(row(behind), paris('08:59'))).toBe(false)
    expect(reminderDue(row(behind), paris('09:00'))).toBe(false)
  })

  it('spaces the reminders of a day without water between 45 minutes and 2 h 30', () => {
    // Every cron run from 9 am to 9 pm, a few seconds late, noting each reminder as send-reminders does.
    let subscription = row({})
    const sentAt: Date[] = []
    for (let quarter = 0; quarter <= 4 * 12; quarter++) {
      const now = new Date(paris('09:00').getTime() + quarter * 15 * 60_000 + 7_000)
      if (reminderDue(subscription, now)) {
        sentAt.push(now)
        subscription = { ...subscription, last_reminder_at: now.toISOString() }
      }
    }
    expect(sentAt.length).toBeGreaterThan(5)
    expect(sentAt[0].getTime()).toBeGreaterThan(paris('09:44').getTime())
    expect(sentAt.at(-1)!.getTime()).toBeLessThan(paris('21:00').getTime())
    for (let index = 1; index < sentAt.length; index++) {
      const gapMinutes = (sentAt[index].getTime() - sentAt[index - 1].getTime()) / 60_000
      expect(gapMinutes).toBeGreaterThanOrEqual(45)
      expect(gapMinutes).toBeLessThanOrEqual(150)
    }
  })

  it('ignores a glass far in the future, and takes one a few minutes ahead as drunk just now', () => {
    const now = paris('15:00')
    const halfway = { water_day: '2027-01-04', water_ml: 1000, water_goal_ml: 2000 }
    expect(reminderDue(row({ ...halfway, last_drink_at: minutesAfter(now, 180) }), now)).toBe(true)
    expect(reminderDue(row({ ...halfway, last_drink_at: minutesAfter(now, 3) }), now)).toBe(false)
  })
})

describe('drinkTimeAccepted', () => {
  it('accepts a phone clock up to 5 minutes ahead, not more', () => {
    const now = paris('15:00')
    expect(drinkTimeAccepted(minutesBefore(now, 600), now)).toBe(true)
    expect(drinkTimeAccepted(now.toISOString(), now)).toBe(true)
    expect(drinkTimeAccepted(minutesAfter(now, 5), now)).toBe(true)
    expect(drinkTimeAccepted(minutesAfter(now, 6), now)).toBe(false)
  })
})

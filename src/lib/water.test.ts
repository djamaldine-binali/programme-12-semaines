import { describe, expect, it } from 'vitest'
import {
  expectedMl,
  formatCentilitres,
  formatLitres,
  glasses,
  GOAL_OPTIONS_ML,
  newlyFilledGlasses,
  suggestedSipMl,
  waterStatus,
} from './water'

const at = (hours: number, minutes = 0) => new Date(2027, 0, 4, hours, minutes)

describe('expectedMl', () => {
  it('spreads the goal from 8 am to 9 pm', () => {
    expect(expectedMl(2000, at(7))).toBe(0)
    expect(expectedMl(2000, at(14, 30))).toBe(1000)
    expect(expectedMl(2000, at(21))).toBe(2000)
    expect(expectedMl(2000, at(23))).toBe(2000)
  })
})

describe('suggestedSipMl', () => {
  it('asks for at least a glass and at most a bottle', () => {
    expect(suggestedSipMl(2000, 950, at(14, 30))).toBe(250)
    expect(suggestedSipMl(2000, 0, at(14, 30))).toBe(500)
    expect(suggestedSipMl(2000, 700, at(14, 30))).toBe(300)
  })

  it('asks nothing when she is on track', () => {
    expect(suggestedSipMl(2000, 1000, at(14, 30))).toBeNull()
    expect(suggestedSipMl(2000, 0, at(7))).toBeNull()
  })
})

describe('formats', () => {
  it('writes litres and centilitres the French way', () => {
    expect(formatLitres(1250)).toBe('1,25 L')
    expect(formatLitres(2000)).toBe('2 L')
    expect(formatCentilitres(250)).toBe('25 cl')
  })
})

describe('glasses', () => {
  it('draws one glass per 25 cl of the goal', () => {
    expect(glasses(0, 2000)).toHaveLength(8)
    expect(glasses(0, 1500)).toHaveLength(6)
    expect(glasses(0, 2500)).toHaveLength(10)
  })

  it('fills only the glasses fully drunk', () => {
    expect(glasses(750, 2000).filter(Boolean)).toHaveLength(3)
    expect(glasses(900, 2000).filter(Boolean)).toHaveLength(3)
    expect(glasses(0, 2000).some(Boolean)).toBe(false)
  })

  it('stops at the goal when she drinks more', () => {
    expect(glasses(3000, 2000).every(Boolean)).toBe(true)
    expect(glasses(3000, 2000)).toHaveLength(8)
  })

  it('fills the whole row exactly when each goal on offer is reached', () => {
    for (const goal of GOAL_OPTIONS_ML) {
      expect(glasses(goal, goal).every(Boolean)).toBe(true)
      expect(glasses(goal - 1, goal).every(Boolean)).toBe(false)
    }
  })

  it('leaves the glasses empty under a full glass, and draws none without a goal', () => {
    expect(glasses(249, 2000).some(Boolean)).toBe(false)
    expect(glasses(250, 2000).filter(Boolean)).toHaveLength(1)
    expect(glasses(0, 0)).toEqual([])
  })
})

describe('newlyFilledGlasses', () => {
  it('names the glass a glass fills, and the two a bottle fills', () => {
    expect(newlyFilledGlasses(750, 1000, 2000)).toEqual([3])
    expect(newlyFilledGlasses(750, 1250, 2000)).toEqual([3, 4])
  })

  it('counts what was already in a glass that was not full', () => {
    expect(newlyFilledGlasses(900, 1150, 2000)).toEqual([3])
    expect(newlyFilledGlasses(900, 950, 2000)).toEqual([])
  })

  it('fills nothing past the goal or when she undoes a glass', () => {
    expect(newlyFilledGlasses(2000, 2250, 2000)).toEqual([])
    expect(newlyFilledGlasses(1000, 750, 2000)).toEqual([])
  })
})

describe('waterStatus', () => {
  it('sends the day, the total, the goal and the time of the latest glass', () => {
    const intakes = [
      { ml: 250, at: '2027-01-04T09:10:00.000Z' },
      { ml: 500, at: '2027-01-04T13:40:00.000Z' },
      { ml: 250, at: '2027-01-04T11:05:00.000Z' },
    ]
    expect(waterStatus('2027-01-04', intakes, 2000)).toEqual({
      day: '2027-01-04',
      totalMl: 1000,
      goalMl: 2000,
      lastDrinkAt: '2027-01-04T13:40:00.000Z',
    })
  })

  it('has no latest glass on a day without water', () => {
    expect(waterStatus('2027-01-04', [], 1500)).toEqual({
      day: '2027-01-04',
      totalMl: 0,
      goalMl: 1500,
      lastDrinkAt: null,
    })
  })
})

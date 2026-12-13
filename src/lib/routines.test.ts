import { describe, expect, it } from 'vitest'
import { routineContent } from './routines'

describe('routineContent', () => {
  it('gives the morning routine of the current month', () => {
    const doses = (month: number) =>
      routineContent('souplesse', month).items.find((item) => item.exercise === 'grenouille')?.dose
    expect([1, 2, 3].map(doses)).toEqual(['45 s', '1 min', '90 s'])
  })

  it('keeps the same posture routine every month', () => {
    expect(routineContent('posture', 3).items).toEqual(routineContent('posture', 1).items)
  })
})

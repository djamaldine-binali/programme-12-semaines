import { describe, expect, it } from 'vitest'
import { program } from '../data/program'
import { doseText, parseTarget, setGoal, setsFor, sideLabel } from './dose'

const doses = Object.values(program.sessions).flatMap((session) =>
  session.items.flatMap((item) => item.months.map((version) => version.dose)),
)

describe('deload weeks', () => {
  it('drop every renfo dose to 2 sets (or 2 rounds) and say so in the text', () => {
    for (const dose of doses) {
      expect(setsFor(dose, true)).toBe(2)
      expect(doseText(dose, true)).toMatch(/^2\D/)
      expect(doseText(dose, true).slice(1)).toBe(dose.text.slice(String(dose.sets).length))
    }
  })

  it('leave normal weeks untouched', () => {
    for (const dose of doses) {
      expect(setsFor(dose, false)).toBe(dose.sets)
      expect(doseText(dose, false)).toBe(dose.text)
    }
  })
})

describe('parseTarget', () => {
  it('reads single values, ranges and max', () => {
    expect(parseTarget('15')).toEqual({ min: 15, max: 15 })
    expect(parseTarget('30–45')).toEqual({ min: 30, max: 45 })
    expect(parseTarget('max')).toBeNull()
  })

  it('understands every seconds target in the program', () => {
    for (const dose of doses.filter((dose) => dose.unit === 'seconds')) {
      expect(parseTarget(dose.target)).not.toBeNull()
    }
  })
})

describe('labels', () => {
  it('describe the goal of one set', () => {
    const squat = program.sessions.bas.items[0].months[0].dose
    expect(setGoal(squat)).toBe('10 répétitions')
    const plank = program.sessions.haut.items[5].months[0].dose
    expect(setGoal(plank)).toBe('15–20 secondes')
    const maxPushUps = {
      text: '4 séries, max propre',
      sets: 4,
      target: 'max',
      unit: 'reps',
      per_side: false,
      note: null,
    } as const
    expect(setGoal(maxPushUps)).toBe('Le maximum, propre')
  })

  it('say leg or side for per-side doses', () => {
    expect(sideLabel(program.sessions.bas.items[2].months[0].dose)).toBe('par jambe')
    expect(sideLabel(program.sessions.bas.items[3].months[0].dose)).toBe('par côté')
    expect(sideLabel(program.sessions.bas.items[0].months[0].dose)).toBeNull()
  })
})

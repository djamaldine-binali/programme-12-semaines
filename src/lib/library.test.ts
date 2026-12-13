import { describe, expect, it } from 'vitest'
import { appearancesOf, describeMonths, exercisesByGroup } from './library'

describe('appearancesOf', () => {
  it('lists the months and doses of a session exercise', () => {
    expect(appearancesOf('squat_chaise')).toEqual([
      { place: 'Renfo bas du corps', months: [1, 2], doses: ['Mois 1\u00a0: 2 × 10', 'Mois 2\u00a0: 3 × 12'] },
      {
        place: 'Circuit corps entier',
        months: [1, 2],
        doses: ['Mois 1\u00a0: 2 tours × 10', 'Mois 2\u00a0: 3 tours × 12'],
      },
    ])
  })

  it('knows the routines', () => {
    expect(appearancesOf('menton')).toEqual([{ place: 'Posture', months: [1, 2, 3], doses: ['10 × 5 s'] }])
  })

  it('lists the doses of the morning routine month by month', () => {
    expect(appearancesOf('grenouille')).toEqual([
      {
        place: 'Souplesse du matin',
        months: [1, 2, 3],
        doses: ['Mois 1\u00a0: 45 s', 'Mois 2\u00a0: 1 min', 'Mois 3\u00a0: 90 s'],
      },
    ])
  })
})

describe('exercisesByGroup', () => {
  it('puts each of the 43 exercises in exactly one group', () => {
    const all = exercisesByGroup().flatMap((group) => group.ids)
    expect(all).toHaveLength(43)
    expect(new Set(all).size).toBe(43)
  })

  it('keeps the exercises that left the sessions in a last group', () => {
    const others = exercisesByGroup().find((group) => group.group === 'Autres exercices')
    expect(others?.ids).toEqual([
      'pont_1j',
      'bulgares',
      'pompes',
      'planche_touches',
      'sdt_1j',
      'montees',
      'dips_tendues',
      'y',
      'mountain',
    ])
  })
})

describe('describeMonths', () => {
  it('reads naturally', () => {
    expect(describeMonths([1, 2, 3])).toBe('tous les mois')
    expect(describeMonths([3])).toBe('mois 3')
    expect(describeMonths([1, 2])).toBe('mois 1 et 2')
  })
})

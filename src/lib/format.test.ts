import { describe, expect, it } from 'vitest'
import { secondsLeftLabel } from './format'

describe('secondsLeftLabel', () => {
  it('agrees with the number, French style', () => {
    expect(secondsLeftLabel(12)).toBe('12 secondes restantes')
    expect(secondsLeftLabel(2)).toBe('2 secondes restantes')
    expect(secondsLeftLabel(1)).toBe('1 seconde restante')
    expect(secondsLeftLabel(0)).toBe('0 seconde restante')
  })
})

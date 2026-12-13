import { describe, expect, it } from 'vitest'
import { nextInCircuit, type CircuitPosition } from './circuit'

function walk(exerciseCount: number, rounds: number): string[] {
  const visited: string[] = []
  let position: CircuitPosition | null = { round: 1, index: 0 }
  while (position) {
    visited.push(`${position.round}.${position.index}`)
    const next = nextInCircuit(position, exerciseCount, rounds)
    if (next?.rest) visited.push('repos')
    position = next?.position ?? null
  }
  return visited
}

describe('nextInCircuit', () => {
  it('does one set of each exercise in a row, rests, then starts the next round', () => {
    expect(walk(3, 2)).toEqual(['1.0', '1.1', '1.2', 'repos', '2.0', '2.1', '2.2'])
  })

  it('ends after the last exercise of the last round, without a rest', () => {
    expect(nextInCircuit({ round: 3, index: 5 }, 6, 3)).toBeNull()
    expect(walk(2, 1)).toEqual(['1.0', '1.1'])
  })
})

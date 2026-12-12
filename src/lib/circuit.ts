export interface CircuitPosition {
  round: number
  index: number
}

/** After an exercise: the next one in the round, or the next round after a rest, or null when the circuit is over. */
export function nextInCircuit(
  position: CircuitPosition,
  exerciseCount: number,
  rounds: number,
): { position: CircuitPosition; rest: boolean } | null {
  if (position.index + 1 < exerciseCount) {
    return { position: { round: position.round, index: position.index + 1 }, rest: false }
  }
  if (position.round < rounds) return { position: { round: position.round + 1, index: 0 }, rest: true }
  return null
}

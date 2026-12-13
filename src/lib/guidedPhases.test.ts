import { describe, expect, it } from 'vitest'
import { program } from '../data/program'
import { runPhases, totalDurationMs } from './guidedPhases'

const runs = program.running.tuesday_runs

describe('runPhases', () => {
  it('wraps the run/walk repetitions in a 5 min warm-up and cool-down', () => {
    const phases = runPhases(runs[0])
    expect(phases).toHaveLength(1 + 8 * 2 + 1)
    expect(phases[0]).toMatchObject({ label: 'Échauffement', durationMs: 300_000 })
    expect(phases[1]).toMatchObject({ label: 'Course', durationMs: 90_000, detail: '1 sur 8' })
    expect(phases[2]).toMatchObject({ label: 'Marche', durationMs: 60_000 })
    expect(phases.at(-1)).toMatchObject({ label: 'Retour au calme', durationMs: 300_000 })
    expect(totalDurationMs(phases)).toBe((300 + 8 * 150 + 300) * 1000)
  })

  it('runs week 11 in one go, up to 20 min with a signal at 15 min', () => {
    const phases = runPhases(runs[10])
    expect(phases).toHaveLength(3)
    expect(phases[1]).toMatchObject({ label: 'Course', durationMs: 1_200_000, markMs: 900_000 })
  })
})

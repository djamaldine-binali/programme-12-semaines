import { program } from '../data/program'
import type { TuesdayRun } from '../data/types'
import { describeRun, type Tone } from './activities'
import type { Cue } from './sound'
import type { TimedPhase } from './timer'

export interface GuidedPhase extends TimedPhase {
  label: string
  tone: Tone
  cue: Cue
  /** Extra line under the label, e.g. "3 sur 8". */
  detail?: string
}

const { warmup_walk_s: warmupS, cooldown_walk_s: cooldownS } = program.running

const warmup: GuidedPhase = {
  label: 'Échauffement',
  detail: 'Marche',
  tone: 'recup',
  cue: 'rest',
  durationMs: warmupS * 1000,
}

const cooldown: GuidedPhase = {
  label: 'Retour au calme',
  detail: 'Marche',
  tone: 'recup',
  cue: 'rest',
  durationMs: cooldownS * 1000,
}

function repeat(reps: number, makeRep: (rep: number) => GuidedPhase[]): GuidedPhase[] {
  return Array.from({ length: reps }, (_, index) => makeRep(index + 1)).flat()
}

export function runPhases(run: TuesdayRun): GuidedPhase[] {
  if (run.continuous && run.run_s_max) {
    const main: GuidedPhase = {
      label: 'Course',
      detail: describeRun(run.week),
      tone: 'course',
      cue: 'work',
      durationMs: run.run_s_max * 1000,
      markMs: run.run_s * 1000,
    }
    return [warmup, main, cooldown]
  }
  const reps = repeat(run.reps, (rep) => [
    { label: 'Course', detail: `${rep} sur ${run.reps}`, tone: 'course', cue: 'work', durationMs: run.run_s * 1000 },
    { label: 'Marche', detail: `${rep} sur ${run.reps}`, tone: 'recup', cue: 'rest', durationMs: run.walk_s * 1000 },
  ])
  return [warmup, ...reps, cooldown]
}

export function walkPhases(durationS: number): GuidedPhase[] {
  return [{ label: 'Marche', detail: 'À ton rythme', tone: 'recup', cue: 'rest', durationMs: durationS * 1000 }]
}

export function totalDurationMs(phases: TimedPhase[]): number {
  return phases.reduce((total, phase) => total + phase.durationMs, 0)
}

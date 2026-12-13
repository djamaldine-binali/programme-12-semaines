import { program } from '../data/program'
import type { SessionId, TemplateActivity } from '../data/types'
import { formatDuration } from './format'
import { easyRunStep, runStepFor } from './schedule'
import type { SessionKind } from './storage'

export type Tone = 'course' | 'recup'

export interface ActivityInfo {
  title: string
  summary: string
  path: string
  kind: SessionKind
}

export const LONG_WALK_S = program.running.long_walk_s

export const sessionKindOf: Record<SessionId, SessionKind> = {
  bas: 'renfo_bas',
  haut: 'renfo_haut',
  circuit: 'circuit',
}

export function describeRun(step: number): string {
  const run = program.running.tuesday_runs[step - 1]
  if (run.continuous && run.run_s_max) {
    return `${run.run_s / 60} à ${run.run_s_max / 60} min sans t'arrêter`
  }
  return `${run.reps} × (${formatDuration(run.run_s)} de course + ${formatDuration(run.walk_s)} de marche)`
}

function sessionInfo(id: SessionId): ActivityInfo {
  const session = program.sessions[id]
  const [min, max] = session.duration_min
  return {
    title: session.title,
    summary: `${session.focus}, ${min} à ${max} min`,
    path: `/seance/${id}`,
    kind: sessionKindOf[id],
  }
}

export function activityInfo(activity: TemplateActivity, week: number, runShift: number): ActivityInfo {
  switch (activity) {
    case 'renfo_bas':
      return sessionInfo('bas')
    case 'renfo_haut':
      return sessionInfo('haut')
    case 'circuit':
      return sessionInfo('circuit')
    case 'course': {
      const step = runStepFor(week, runShift)
      const summary = step === week ? describeRun(step) : `Étape de la semaine ${step} : ${describeRun(step)}`
      return { title: 'Course', summary, path: '/course', kind: 'course' }
    }
    case 'course_facile': {
      const step = easyRunStep(runStepFor(week, runShift))
      return {
        title: 'Course facile',
        summary: `Étape de la semaine ${step} : ${describeRun(step)}`,
        path: '/course/facile',
        kind: 'course_facile',
      }
    }
    case 'marche_mobilite':
      return {
        title: 'Marche et mobilité',
        summary: program.week_template.find((day) => day.activity === 'marche_mobilite')?.detail ?? '',
        path: '/routine/posture',
        kind: 'posture',
      }
    case 'marche_longue':
      return {
        title: 'Marche longue',
        summary: `${LONG_WALK_S / 60} min à ton rythme, puis les étirements`,
        path: '/marche',
        kind: 'marche_longue',
      }
  }
}

export const sessionKindLabels: Record<SessionKind, string> = {
  renfo_bas: program.sessions.bas.title,
  renfo_haut: program.sessions.haut.title,
  circuit: program.sessions.circuit.title,
  course: 'Course',
  course_facile: 'Course facile',
  marche_longue: 'Marche longue',
  posture: 'Posture',
  etirements: 'Étirements',
  souplesse: 'Souplesse du matin',
}

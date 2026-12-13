import { program } from '../data/program'
import type { RoutineItem } from '../data/types'

export type RoutineKind = 'posture' | 'etirements' | 'souplesse'

export interface RoutineContent {
  title: string
  when: string
  durationText: string
  holdNote?: string
  items: RoutineItem[]
}

export function routineContent(kind: RoutineKind, month: number): RoutineContent {
  switch (kind) {
    case 'posture': {
      const routine = program.posture_routine
      return { title: 'Posture', when: routine.when, durationText: `${routine.duration_min} min`, items: routine.items }
    }
    case 'etirements': {
      const routine = program.stretch_routine
      return {
        title: 'Étirements',
        when: routine.when,
        durationText: `${routine.duration_min.join(' à ')} min`,
        holdNote: routine.hold_note,
        items: routine.items,
      }
    }
    case 'souplesse': {
      const routine = program.morning_routine
      return {
        title: 'Souplesse du matin',
        when: routine.when,
        durationText: `${routine.duration_min} min`,
        holdNote: routine.hold_note,
        items: routine.months[month - 1].items,
      }
    }
  }
}

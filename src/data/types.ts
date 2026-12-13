export type DayName = 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi' | 'dimanche'

export type TemplateActivity =
  'renfo_bas' | 'course' | 'renfo_haut' | 'marche_mobilite' | 'circuit' | 'course_facile' | 'marche_longue'

export interface Meta {
  title: string
  language: string
  audience: string
  goals: { affiner: string; muscler: string }
  equipment: string[]
  never_show: string[]
}

export interface WeekTemplateDay {
  day: DayName
  activity: TemplateActivity
  detail?: string
}

export interface Rules {
  rest_between_sets_s: number[]
  deload_weeks: number[]
  deload_rule: string
  progression_rule: string
  stretch_after: string
  steps_per_day_by_month: number[]
  running_pain_rule: string
  listen_to_body: string
}

export interface Exercise {
  id: string
  name: string
  cue: string
  youtube_id: string
  youtube_url: string
  diagram_svg: string
}

export type DoseUnit = 'reps' | 'seconds' | 'taps'

export interface Dose {
  text: string
  sets: number
  /** "12", "12–15" or "max" */
  target: string
  unit: DoseUnit
  per_side: boolean
  note: string | null
}

export interface MonthVersion {
  month: 1 | 2 | 3
  exercise: string
  dose: Dose
}

export interface SessionItem {
  months: MonthVersion[]
}

export interface Session {
  title: string
  focus: string
  duration_min: number[]
  /** One set of each exercise in a row, then a rest: `dose.sets` counts the rounds. */
  circuit?: boolean
  items: SessionItem[]
}

export type SessionId = 'bas' | 'haut' | 'circuit'

export interface RoutineItem {
  exercise: string
  dose: string
}

export interface PostureRoutine {
  when: string
  duration_min: number
  items: RoutineItem[]
}

export interface StretchRoutine {
  when: string
  duration_min: number[]
  hold_note: string
  items: RoutineItem[]
}

/** The same routine every morning, made a little harder each month. */
export interface MorningRoutine {
  when: string
  duration_min: number
  hold_note: string
  months: { month: 1 | 2 | 3; items: RoutineItem[] }[]
}

export interface TuesdayRun {
  week: number
  reps: number
  run_s: number
  walk_s: number
  deload: boolean
  run_s_max?: number
  continuous?: boolean
}

export interface Running {
  warmup_walk_s: number
  cooldown_walk_s: number
  long_walk_s: number
  pace_note: string
  tuesday_runs: TuesdayRun[]
}

export interface Tip {
  title: string
  text: string
}

export interface Program {
  meta: Meta
  week_template: WeekTemplateDay[]
  rules: Rules
  exercises: Record<string, Exercise>
  sessions: Record<SessionId, Session>
  posture_routine: PostureRoutine
  stretch_routine: StretchRoutine
  morning_routine: MorningRoutine
  running: Running
  nutrition: Tip[]
  daily_life: Tip[]
}

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FinishPanel } from '../components/FinishPanel'
import { HoldTimer } from '../components/HoldTimer'
import { RestTimer } from '../components/RestTimer'
import { SessionHeader } from '../components/SessionHeader'
import { program } from '../data/program'
import { addDays } from '../lib/schedule'
import { defaultState, type SavedState } from '../lib/storage'
import { CircuitWorkout } from './CircuitWorkout'
import { findAll, findType, renderScreen, resetScreen, textOf, type Element } from './screenHarness'
import { StepLayout } from './StepLayout'

const app = vi.hoisted(() => ({
  state: null as unknown as SavedState,
  today: '',
  navigate: vi.fn(),
}))

vi.mock('react', async (importOriginal) => {
  const { fakeUseState } = await import('./screenHarness')
  return { ...(await importOriginal<typeof import('react')>()), useState: fakeUseState }
})
vi.mock('../state/appStateContext', () => ({
  useAppState: () => ({
    state: app.state,
    update: (change: (previous: SavedState) => SavedState) => {
      app.state = change(app.state)
    },
  }),
}))
vi.mock('../lib/useToday', () => ({ useToday: () => app.today }))
vi.mock('../lib/useWakeLock', () => ({ useWakeLock: () => {} }))
vi.mock('../lib/sound', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/sound')>()),
  unlockAudio: () => {},
}))
vi.mock('../lib/router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/router')>()),
  navigate: app.navigate,
}))

const START = '2027-01-04'
const exerciseName = (id: string) => program.exercises[id].name

function startCircuit(week: number) {
  resetScreen()
  app.navigate.mockClear()
  app.today = addDays(START, (week - 1) * 7)
  app.state = { ...defaultState, startDate: START, settings: { ...defaultState.settings, restSeconds: 90 } }
}

const render = () => renderScreen(() => CircuitWorkout({ sessionId: 'circuit' }))

function step(): Element {
  const layout = findType(render(), StepLayout)
  if (!layout) throw new Error('No exercise on screen')
  return layout
}

function mainButton(): Element {
  return findAll(step().props.children as Element, (element) => element.type === 'button')[0]
}

const call = (element: Element | undefined, handler: string) => (element!.props[handler] as () => void)()

/** Does or skips the exercise on screen, timing the hold if it is one. */
function finishStep(how: 'do' | 'skip') {
  if (how === 'skip') return call(step(), 'onSkip')
  call(mainButton(), 'onClick')
  const hold = findType(render(), HoldTimer)
  if (hold) call(hold, 'onDone')
}

function endRest() {
  call(findType(render(), RestTimer), 'onDone')
}

describe('CircuitWorkout', () => {
  beforeEach(() => startCircuit(1))

  it('starts on the first exercise of round 1, without asking before leaving', () => {
    expect(step().props.exercise).toMatchObject({ name: exerciseName('squat_chaise') })
    expect(textOf(step().props.dose as Element)).toBe('Tour 1 sur 2')
    expect(textOf(mainButton())).toBe('Exercice suivant')
    expect(findType(render(), SessionHeader)?.props).toMatchObject({ progress: '1 sur 6', confirmQuit: false })
  })

  it('goes to the next exercise of the same round without a rest', () => {
    finishStep('do')
    expect(findType(render(), RestTimer)).toBeUndefined()
    expect(step().props.exercise).toMatchObject({ name: exerciseName('pompes_chaise') })
    expect(textOf(step().props.dose as Element)).toBe('Tour 1 sur 2')
    expect(findType(render(), SessionHeader)?.props).toMatchObject({ progress: '2 sur 6', confirmQuit: true })
  })

  it('times the side plank of the round on both sides instead of counting it', () => {
    for (let index = 0; index < 5; index++) finishStep('do')
    expect(step().props.exercise).toMatchObject({ name: exerciseName('gainage_lat') })
    expect(textOf(step().props.children as Element)).toContain('10–20 secondes par côté')
    expect(textOf(mainButton())).toBe('Lancer la série')

    call(mainButton(), 'onClick')
    const hold = findType(render(), HoldTimer)
    expect(findType(render(), StepLayout)).toBeUndefined()
    expect(hold?.props.steps).toMatchObject([
      { label: 'En place' },
      { label: 'Premier côté', durationMs: 20_000, markMs: 10_000 },
      { label: 'Change de côté' },
      { label: 'Deuxième côté', durationMs: 20_000 },
    ])
  })

  it('says to keep the knees down for the side plank in month 1 only', () => {
    for (let index = 0; index < 5; index++) finishStep('do')
    expect(step().props).toMatchObject({ exercise: { name: exerciseName('gainage_lat') }, note: 'genoux au sol' })

    startCircuit(5)
    for (let index = 0; index < 5; index++) finishStep('do')
    expect(step().props.exercise).toMatchObject({ name: exerciseName('gainage_lat') })
    expect(step().props.note).toBeUndefined()
  })

  it('rests with the chosen time after the last exercise of a round, then starts the next round', () => {
    for (let index = 0; index < 6; index++) finishStep('do')
    const rest = findType(render(), RestTimer)
    expect(rest?.props).toMatchObject({ seconds: 90, next: `tour 2 sur 2, ${exerciseName('squat_chaise')}` })
    expect(findType(render(), StepLayout)).toBeUndefined()

    endRest()
    expect(textOf(step().props.dose as Element)).toBe('Tour 2 sur 2')
    expect(step().props).toMatchObject({ isFirst: true, exercise: { name: exerciseName('squat_chaise') } })
    expect(findType(render(), SessionHeader)?.props).toMatchObject({ progress: '1 sur 6' })
  })

  it('goes back within the round, never to the previous round', () => {
    for (let index = 0; index < 6; index++) finishStep('do')
    endRest()
    finishStep('do')
    finishStep('do')
    call(step(), 'onPrevious')
    expect(textOf(step().props.dose as Element)).toBe('Tour 2 sur 2')
    expect(step().props.exercise).toMatchObject({ name: exerciseName('pompes_chaise') })
  })

  it('records the circuit once at the end of the last round, without a last rest', () => {
    for (let index = 0; index < 6; index++) finishStep('do')
    endRest()
    for (let index = 0; index < 6; index++) finishStep('do')

    expect(findType(render(), RestTimer)).toBeUndefined()
    expect(findType(render(), FinishPanel)?.props).toMatchObject({ title: 'Séance terminée' })
    expect(app.state.log).toEqual([{ day: app.today, kind: 'circuit', finishedAt: expect.any(String) }])
    expect(app.navigate).not.toHaveBeenCalled()
  })

  it('does 3 rounds from month 2, and only 2 on the week 8 deload', () => {
    startCircuit(5)
    expect(textOf(step().props.dose as Element)).toBe('Tour 1 sur 3')

    startCircuit(8)
    expect(textOf(step().props.dose as Element)).toBe('Tour 1 sur 2 · semaine allégée')
    let rests = 0
    while (!findType(render(), FinishPanel)) {
      if (findType(render(), RestTimer)) {
        rests++
        endRest()
      } else finishStep('do')
    }
    expect(rests).toBe(1)
  })

  it('goes straight to the next round, without a rest, when the whole round was skipped', () => {
    for (let index = 0; index < 6; index++) finishStep('skip')
    expect(findType(render(), RestTimer)).toBeUndefined()
    expect(textOf(step().props.dose as Element)).toBe('Tour 2 sur 2')
    expect(step().props.exercise).toMatchObject({ name: exerciseName('squat_chaise') })
  })

  it('still rests after a round where only one exercise was done', () => {
    finishStep('do')
    for (let index = 0; index < 5; index++) finishStep('skip')
    expect(findType(render(), RestTimer)).toBeDefined()
  })

  it('records nothing and leaves when every exercise of every round was skipped', () => {
    for (let index = 0; index < 12; index++) finishStep('skip')

    expect(app.navigate).toHaveBeenCalledWith('/', { replace: true })
    expect(app.state.log).toEqual([])
    expect(findType(render(), FinishPanel)).toBeUndefined()
  })

  it('records the circuit when only one exercise of the last round was done', () => {
    for (let index = 0; index < 11; index++) finishStep('skip')
    finishStep('do')

    expect(app.navigate).not.toHaveBeenCalled()
    expect(app.state.log).toHaveLength(1)
  })
})

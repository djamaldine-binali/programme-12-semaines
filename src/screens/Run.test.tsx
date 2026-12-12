import { describe, expect, it, vi } from 'vitest'
import { GuidedSession } from '../components/GuidedSession'
import { activityInfo, describeRun } from '../lib/activities'
import { runPhases } from '../lib/guidedPhases'
import { program } from '../data/program'
import { addDays } from '../lib/schedule'
import { defaultState, type SavedState } from '../lib/storage'
import { Run } from './Run'
import { findType, renderScreen, resetScreen, textOf, type Element } from './screenHarness'

const app = vi.hoisted(() => ({ state: null as unknown as SavedState, today: '' }))

vi.mock('react', async (importOriginal) => {
  const { fakeUseState } = await import('./screenHarness')
  return { ...(await importOriginal<typeof import('react')>()), useState: fakeUseState }
})
vi.mock('../state/appStateContext', () => ({ useAppState: () => ({ state: app.state, update: () => {} }) }))
vi.mock('../lib/useToday', () => ({ useToday: () => app.today }))

const START = '2027-01-04'

function openRun({ week, runShift = 0, easy }: { week: number; runShift?: number; easy: boolean }) {
  resetScreen()
  app.state = { ...defaultState, startDate: START, runShift }
  // Saturday of that week, or Tuesday for the regular run.
  app.today = addDays(START, (week - 1) * 7 + (easy ? 5 : 1))
  const session = findType(
    renderScreen(() => Run({ easy })),
    GuidedSession,
  )
  return session!.props
}

const heading = (props: Record<string, unknown>) => textOf(props.heading as Element)

describe('Run, easy Saturday run', () => {
  it("repeats step 1 in week 1, and the step before Tuesday's afterwards", () => {
    const week1 = openRun({ week: 1, easy: true })
    expect(heading(week1)).toBe(
      `Course facile${describeRun(1)}L'étape de la semaine 1, sans chercher à aller plus loin.`,
    )
    expect(week1.phases).toEqual(runPhases(program.running.tuesday_runs[0]))

    const week6 = openRun({ week: 6, easy: true })
    expect(heading(week6)).toContain(describeRun(5))
    expect(heading(week6)).toContain("L'étape de la semaine 5")
    expect(week6.phases).toEqual(runPhases(program.running.tuesday_runs[4]))
  })

  it('follows the shifted Tuesday step, like the week list', () => {
    const props = openRun({ week: 7, runShift: 2, easy: true })
    expect(heading(props)).toContain("L'étape de la semaine 4")
    expect(activityInfo('course_facile', 7, 2).summary).toBe(`Étape de la semaine 4 : ${describeRun(4)}`)
  })

  it('records an easy run and offers no step adjustment afterwards', () => {
    const props = openRun({ week: 3, easy: true })
    expect(props).toMatchObject({
      title: 'Course facile',
      finishedTitle: 'Course facile terminée',
      kind: 'course_facile',
    })
    expect(props.finishExtras).toBeUndefined()
  })

  it('never says a step is being repeated, even with a shifted run', () => {
    expect(heading(openRun({ week: 5, runShift: 2, easy: false }))).toContain('Tu refais une étape')
    expect(heading(openRun({ week: 5, runShift: 2, easy: true }))).not.toContain('Tu refais une étape')
  })

  it("keeps the adjustment after Tuesday's run", () => {
    const props = openRun({ week: 3, easy: false })
    expect(props).toMatchObject({ title: 'Course', kind: 'course' })
    expect(props.finishExtras).toBeTypeOf('function')
  })
})

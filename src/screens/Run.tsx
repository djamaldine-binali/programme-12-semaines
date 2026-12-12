import { useState } from 'react'
import cocon from '../components/cocon.module.css'
import { GuidedSession } from '../components/GuidedSession'
import layout from '../components/sessionLayout.module.css'
import { program } from '../data/program'
import { describeRun } from '../lib/activities'
import { formatDuration } from '../lib/format'
import { runPhases, totalDurationMs } from '../lib/guidedPhases'
import { currentRunStep, easyRunStep, elapsedWeek } from '../lib/schedule'
import { useToday } from '../lib/useToday'
import { useAppState } from '../state/appStateContext'
import { RunAdjustment } from './RunAdjustment'

/** Tuesday's run, or with `easy` Saturday's easy run: the step before, with no step to adjust afterwards. */
export function Run({ easy = false }: { easy?: boolean }) {
  const { state } = useAppState()
  const today = useToday()
  const [step] = useState(() => {
    const tuesdayStep = currentRunStep(state.startDate, today, state.runShift)
    return easy ? easyRunStep(tuesdayStep) : tuesdayStep
  })
  const run = program.running.tuesday_runs[step - 1]
  const phases = runPhases(run)
  const isRepeat = !easy && state.startDate !== null && step < elapsedWeek(state.startDate, today)
  const title = easy ? 'Course facile' : 'Course'

  return (
    <GuidedSession
      title={title}
      finishedTitle={`${title} terminée`}
      kind={easy ? 'course_facile' : 'course'}
      phases={phases}
      markMessage={
        run.run_s_max
          ? `${run.run_s / 60} min : objectif atteint. Continue jusqu'à ${run.run_s_max / 60} si tu te sens bien.`
          : undefined
      }
      offerStretch
      finishExtras={easy ? undefined : (finishedAt) => <RunAdjustment finishedAt={finishedAt} />}
      heading={
        <>
          <h1>{easy ? 'Course facile' : `Course de la semaine ${step}`}</h1>
          <p className={layout.plan}>{describeRun(step)}</p>
          {easy && <p className={cocon.muted}>L'étape de la semaine {step}, sans chercher à aller plus loin.</p>}
          {isRepeat && <p className={cocon.muted}>Tu refais une étape, c'est prévu par le programme.</p>}
        </>
      }
      intro={
        <>
          <p className={cocon.soft}>
            {formatDuration(program.running.warmup_walk_s)} de marche avant et après, soit{' '}
            {formatDuration(totalDurationMs(phases) / 1000)} en tout. {program.running.pace_note}
          </p>
          <div className={cocon.note}>
            <strong>Trop dur ou douloureux</strong>
            {program.rules.running_pain_rule}
          </div>
        </>
      }
    />
  )
}

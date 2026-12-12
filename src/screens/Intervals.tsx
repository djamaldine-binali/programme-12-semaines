import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import cocon from '../components/cocon.module.css'
import { Diagram } from '../components/Diagram'
import { GuidedSession } from '../components/GuidedSession'
import layout from '../components/sessionLayout.module.css'
import { VideoFacade } from '../components/VideoFacade'
import { program } from '../data/program'
import { describeIntervals, LONG_WALK_S } from '../lib/activities'
import { formatDuration } from '../lib/format'
import { intervalPhases } from '../lib/guidedPhases'
import { sessionContext } from '../lib/schedule'
import { useToday } from '../lib/useToday'
import { useAppState } from '../state/appStateContext'
import styles from './Intervals.module.css'

export function Intervals() {
  const { state } = useAppState()
  const today = useToday()
  const [context] = useState(() => sessionContext(state.startDate, today))
  const intervals = program.running.saturday_intervals[context.month - 1]

  return (
    <GuidedSession
      title="Fractionné"
      finishedTitle="Fractionné terminé"
      kind="fractionne"
      phases={intervalPhases(intervals)}
      offerStretch
      duringRun={intervals.mode === 'maison' && <DemoExercise id={intervals.demo_exercise} />}
      heading={
        <>
          <h1>Fractionné du mois {context.month}</h1>
          <p className={layout.plan}>{describeIntervals(context.month)}</p>
        </>
      }
      intro={
        <>
          {context.deload && (
            <div className={`${cocon.note} ${cocon.stack}`}>
              <p>
                <strong>Semaine allégée</strong>
                Cette semaine, une marche de {LONG_WALK_S / 60} min remplace le fractionné.
              </p>
              <a href="#/marche" className={`${cocon.button} ${styles.walk}`}>
                Faire la marche
              </a>
            </div>
          )}
          {intervals.mode === 'maison' ? (
            <>
              <p className={cocon.soft}>
                À chaque effort, un mouvement différent, dans cet ordre&nbsp;: {intervals.moves.join(', ')}.
              </p>
              <DemoExercise id={intervals.demo_exercise} />
            </>
          ) : (
            <>
              <p className={cocon.soft}>{formatDuration(program.running.warmup_walk_s)} de marche avant et après.</p>
              <div className={cocon.note}>
                <strong>Trop dur ou douloureux</strong>
                {program.rules.running_pain_rule}
              </div>
            </>
          )}
        </>
      }
    />
  )
}

function DemoExercise({ id }: { id: string }) {
  const exercise = program.exercises[id]
  return (
    <details className={styles.demo}>
      <summary className={cocon.rowLink}>
        <span className={`${cocon.rowText} ${cocon.rowTitle}`}>Fiche {exercise.name.toLowerCase()}</span>
        <ChevronDown size={18} aria-hidden="true" className={cocon.chevron} />
      </summary>
      <div className={cocon.stack}>
        <Diagram exercise={exercise} />
        <p className={cocon.soft}>{exercise.cue}</p>
        <VideoFacade exercise={exercise} />
      </div>
    </details>
  )
}

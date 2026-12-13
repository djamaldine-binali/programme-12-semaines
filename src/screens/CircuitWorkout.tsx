import { useState } from 'react'
import cocon from '../components/cocon.module.css'
import { FinishPanel } from '../components/FinishPanel'
import { HoldTimer } from '../components/HoldTimer'
import { RestTimer } from '../components/RestTimer'
import { SessionHeader } from '../components/SessionHeader'
import layout from '../components/sessionLayout.module.css'
import { program } from '../data/program'
import type { SessionId } from '../data/types'
import { sessionKindOf } from '../lib/activities'
import { nextInCircuit, type CircuitPosition } from '../lib/circuit'
import { parseTarget, setGoal, setsFor, sideLabel } from '../lib/dose'
import { holdSteps } from '../lib/holdSteps'
import { navigate } from '../lib/router'
import { sessionContext } from '../lib/schedule'
import { unlockAudio } from '../lib/sound'
import { useToday } from '../lib/useToday'
import { useWakeLock } from '../lib/useWakeLock'
import { useAppState } from '../state/appStateContext'
import { useLogSession } from '../state/useLogSession'
import { StepLayout } from './StepLayout'
import styles from './Workout.module.css'

type Stage = 'ready' | 'holding' | 'resting' | 'finished'

/** One set of each exercise in a row, then a rest, round after round. */
export function CircuitWorkout({ sessionId }: { sessionId: SessionId }) {
  const { state } = useAppState()
  const logSession = useLogSession()
  const today = useToday()
  const [context] = useState(() => sessionContext(state.startDate, today))
  const session = program.sessions[sessionId]
  const steps = session.items.map((item) => item.months[context.month - 1])
  // program.test.ts checks that every exercise of a circuit has the same number of rounds.
  const rounds = setsFor(steps[0].dose, context.deload)

  const [position, setPosition] = useState<CircuitPosition>({ round: 1, index: 0 })
  const [exercisesDone, setExercisesDone] = useState(0)
  const [doneBeforeRound, setDoneBeforeRound] = useState(0)
  const [stage, setStage] = useState<Stage>('ready')
  const [finishedAt, setFinishedAt] = useState<string | null>(null)
  useWakeLock(stage !== 'finished')

  const step = steps[position.index]
  const exercise = program.exercises[step.exercise]
  const holdTarget = step.dose.unit === 'seconds' ? parseTarget(step.dose.target) : null
  const next = nextInCircuit(position, steps.length, rounds)
  const side = sideLabel(step.dose)

  function advance(done: boolean) {
    const count = done ? exercisesDone + 1 : exercisesDone
    setExercisesDone(count)
    if (next) {
      setPosition(next.position)
      // A round where everything was skipped needs no rest.
      const rest = next.rest && count > doneBeforeRound
      if (next.rest) setDoneBeforeRound(count)
      setStage(rest ? 'resting' : 'ready')
      return
    }
    // Skipping every exercise is not a session done.
    if (count === 0) {
      navigate('/', { replace: true })
      return
    }
    setFinishedAt(logSession(sessionKindOf[sessionId]))
    setStage('finished')
  }

  function doneLabel(): string {
    if (!next) return 'Terminer la séance'
    return next.rest ? 'Fin du tour' : 'Exercice suivant'
  }

  if (stage === 'finished' && finishedAt) {
    return <FinishPanel title="Séance terminée" finishedAt={finishedAt} offerStretch />
  }

  return (
    <div className={layout.screen}>
      <SessionHeader
        title={session.title}
        progress={`${position.index + 1} sur ${steps.length}`}
        confirmQuit={exercisesDone > 0 || position.index > 0 || position.round > 1 || stage !== 'ready'}
        segments={{ count: steps.length, current: position.index }}
      />

      {stage === 'holding' && holdTarget && (
        <HoldTimer steps={holdSteps(holdTarget.min, holdTarget.max, step.dose.per_side)} onDone={() => advance(true)} />
      )}

      {stage === 'resting' && (
        <RestTimer
          seconds={state.settings.restSeconds}
          next={`tour ${position.round} sur ${rounds}, ${exercise.name}`}
          onDone={() => setStage('ready')}
        />
      )}

      {stage === 'ready' && (
        <StepLayout
          key={`${position.round}-${position.index}`}
          exercise={exercise}
          dose={
            <p className={styles.dose}>
              Tour {position.round} sur {rounds}
              {context.deload && <span> · semaine allégée</span>}
            </p>
          }
          note={step.dose.note ?? undefined}
          isFirst={position.index === 0}
          onPrevious={() => setPosition({ ...position, index: position.index - 1 })}
          onSkip={() => advance(false)}
        >
          <p className={cocon.soft}>
            {setGoal(step.dose)}
            {side && ` ${side}`}
          </p>
          {step.dose.unit === 'seconds' ? (
            <button
              type="button"
              className={`${cocon.button} ${cocon.primary} ${cocon.block}`}
              onClick={() => {
                unlockAudio()
                setStage('holding')
              }}
            >
              Lancer la série
            </button>
          ) : (
            <button
              type="button"
              className={`${cocon.button} ${cocon.primary} ${cocon.block}`}
              onClick={() => {
                unlockAudio()
                advance(true)
              }}
            >
              {doneLabel()}
            </button>
          )}
        </StepLayout>
      )}
    </div>
  )
}

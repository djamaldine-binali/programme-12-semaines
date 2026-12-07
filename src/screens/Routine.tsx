import { useState } from 'react'
import cocon from '../components/cocon.module.css'
import { FinishPanel } from '../components/FinishPanel'
import { HoldTimer } from '../components/HoldTimer'
import { SessionHeader } from '../components/SessionHeader'
import layout from '../components/sessionLayout.module.css'
import { SessionSheet } from '../components/SessionSheet'
import { program } from '../data/program'
import { routineHoldSteps } from '../lib/holdSteps'
import { parseRoutineHold } from '../lib/routineDose'
import { unlockAudio } from '../lib/sound'
import { navigate } from '../lib/router'
import { useWakeLock } from '../lib/useWakeLock'
import { useLogSession } from '../state/useLogSession'
import styles from './Routine.module.css'
import { RoutineStep } from './RoutineStep'

type Stage = 'intro' | 'step' | 'holding' | 'finished'

const routines = {
  posture: {
    title: 'Posture',
    routine: program.posture_routine,
    durationText: `${program.posture_routine.duration_min} min`,
  },
  etirements: {
    title: 'Étirements',
    routine: program.stretch_routine,
    durationText: `${program.stretch_routine.duration_min.join(' à ')} min`,
  },
}

export function Routine({ kind }: { kind: 'posture' | 'etirements' }) {
  const logSession = useLogSession()
  const { title, routine, durationText } = routines[kind]
  const holdNote = 'hold_note' in routine ? routine.hold_note : undefined
  const [index, setIndex] = useState(0)
  const [doneCount, setDoneCount] = useState(0)
  const [stage, setStage] = useState<Stage>('intro')
  const [finishedAt, setFinishedAt] = useState<string | null>(null)
  useWakeLock(stage === 'step' || stage === 'holding')

  const item = routine.items[index]
  const hold = parseRoutineHold(item.dose)

  function showStep(stepIndex: number) {
    setIndex(stepIndex)
    setStage('step')
  }

  /** `done` is false when the exercise was skipped. */
  function advance(done: boolean) {
    const completed = doneCount + (done ? 1 : 0)
    setDoneCount(completed)
    if (index + 1 < routine.items.length) {
      showStep(index + 1)
      return
    }
    // Skipping every exercise is not a routine done.
    if (completed === 0) {
      navigate('/', { replace: true })
      return
    }
    setFinishedAt(logSession(kind))
    setStage('finished')
  }

  if (stage === 'finished' && finishedAt) {
    return <FinishPanel title={`${title}\u00a0: c'est fait`} finishedAt={finishedAt} offerStretch={false} />
  }

  if (stage === 'intro') {
    return (
      <div className={layout.screen}>
        <SessionHeader title={title} confirmQuit={false} />
        <div className={layout.lead}>
          <h1>{title}</h1>
          <p className={cocon.muted}>
            {durationText}, {routine.when}.
          </p>
        </div>
        <SessionSheet>
          {holdNote && <p className={cocon.soft}>{holdNote}</p>}
          <ol className={cocon.list}>
            {routine.items.map((routineItem) => (
              <li key={routineItem.exercise} className={`${cocon.row} ${styles.item}`}>
                <span className={cocon.rowTitle}>{program.exercises[routineItem.exercise].name}</span>
                <span className={cocon.rowValue}>{routineItem.dose}</span>
              </li>
            ))}
          </ol>
          <div className={layout.actions}>
            <button
              type="button"
              className={`${cocon.button} ${cocon.primary} ${cocon.block}`}
              onClick={() => {
                unlockAudio()
                setStage('step')
              }}
            >
              Démarrer
            </button>
          </div>
        </SessionSheet>
      </div>
    )
  }

  return (
    <div className={layout.screen}>
      <SessionHeader
        title={title}
        progress={`${index + 1} sur ${routine.items.length}`}
        confirmQuit={index > 0 || stage === 'holding'}
        segments={{ count: routine.items.length, current: index }}
      />
      {stage === 'holding' && hold ? (
        <HoldTimer steps={routineHoldSteps(hold)} onDone={() => advance(true)} />
      ) : (
        <RoutineStep
          key={index}
          exercise={program.exercises[item.exercise]}
          dose={item.dose}
          note={holdNote}
          timed={hold !== null}
          isFirst={index === 0}
          isLast={index === routine.items.length - 1}
          onStartHold={() => {
            unlockAudio()
            setStage('holding')
          }}
          onPrevious={() => showStep(index - 1)}
          onDone={() => advance(true)}
          onSkip={() => advance(false)}
        />
      )}
    </div>
  )
}

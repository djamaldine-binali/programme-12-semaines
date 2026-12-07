import { useCue } from '../lib/useCue'
import { useSequenceTimer } from '../lib/useSequenceTimer'
import cocon from './cocon.module.css'
import layout from './sessionLayout.module.css'
import { SessionSheet } from './SessionSheet'
import styles from './timerLayout.module.css'
import { TimerRing } from './TimerRing'

interface RestTimerProps {
  seconds: number
  /** "série 2 sur 3, Squat sur chaise" */
  next: string
  onDone: () => void
}

export function RestTimer({ seconds, next, onDone }: RestTimerProps) {
  const cue = useCue()
  const timer = useSequenceTimer([{ durationMs: seconds * 1000 }], {
    onDone: () => {
      cue('work')
      onDone()
    },
  })

  return (
    <SessionSheet>
      <div className={styles.timer}>
        <TimerRing remainingMs={timer.position.remainingMs} durationMs={seconds * 1000} label="Repos" />
        <p className={styles.next}>
          Ensuite&nbsp;: <strong>{next}</strong>
        </p>
      </div>
      <div className={layout.actions}>
        <button type="button" className={`${cocon.button} ${cocon.primary} ${cocon.block}`} onClick={timer.skipPhase}>
          Passer le repos
        </button>
        <button
          type="button"
          className={`${cocon.textButton} ${styles.pause}`}
          onClick={timer.running ? timer.pause : timer.resume}
        >
          {timer.running ? 'Pause' : 'Reprendre'}
        </button>
      </div>
    </SessionSheet>
  )
}

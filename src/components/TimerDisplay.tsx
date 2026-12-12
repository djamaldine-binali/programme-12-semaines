import { formatClock, secondsLeftLabel } from '../lib/format'
import { displaySeconds } from '../lib/timer'
import { useFocusOnMount } from '../lib/useFocusOnMount'
import styles from './TimerDisplay.module.css'

interface TimerDisplayProps {
  remainingMs: number
  phase: string
  detail?: string
  next?: string
  /** Running phases are dark, walking and recovery light: the switch reads at arm's length. */
  effort: boolean
}

export function TimerDisplay({ remainingMs, phase, detail, next, effort }: TimerDisplayProps) {
  const phaseRef = useFocusOnMount<HTMLParagraphElement>()
  return (
    <div className={effort ? `${styles.display} ${styles.effort}` : styles.display}>
      <p ref={phaseRef} tabIndex={-1} className={styles.phase} aria-live="polite">
        {phase}
      </p>
      <p className={styles.digits} role="timer" aria-label={secondsLeftLabel(displaySeconds(remainingMs))}>
        {formatClock(displaySeconds(remainingMs))}
      </p>
      {detail && <p className={styles.detail}>{detail}</p>}
      {next && <p className={styles.next}>Ensuite&nbsp;: {next}</p>}
    </div>
  )
}

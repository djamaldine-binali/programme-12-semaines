import { formatClock, secondsLeftLabel } from '../lib/format'
import { displaySeconds, remainingShare } from '../lib/timer'
import { useFocusOnMount } from '../lib/useFocusOnMount'
import styles from './timerLayout.module.css'

const RADIUS = 95
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

interface TimerRingProps {
  remainingMs: number
  durationMs: number
  label: string
}

/** The ring follows the time left at each tick, without a CSS transition. */
export function TimerRing({ remainingMs, durationMs, label }: TimerRingProps) {
  const labelRef = useFocusOnMount<HTMLParagraphElement>()
  const offset = CIRCUMFERENCE * (1 - remainingShare(remainingMs, durationMs))

  return (
    <div className={styles.ring}>
      <svg viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
        <circle className={styles.track} cx="100" cy="100" r={RADIUS} />
        <circle
          className={styles.progress}
          cx="100"
          cy="100"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          transform="rotate(-90 100 100)"
        />
      </svg>
      <div className={styles.center}>
        <p ref={labelRef} tabIndex={-1} className={styles.label} aria-live="polite">
          {label}
        </p>
        <p className={styles.digits} role="timer" aria-label={secondsLeftLabel(displaySeconds(remainingMs))}>
          {formatClock(displaySeconds(remainingMs))}
        </p>
      </div>
    </div>
  )
}

import { useState } from 'react'
import type { HoldStep } from '../lib/holdSteps'
import { useCue } from '../lib/useCue'
import { useSequenceTimer } from '../lib/useSequenceTimer'
import { SessionSheet } from './SessionSheet'
import styles from './timerLayout.module.css'
import { TimerControls } from './TimerControls'
import { TimerRing } from './TimerRing'

export function HoldTimer({ steps, onDone }: { steps: HoldStep[]; onDone: () => void }) {
  const cue = useCue()
  const [markedStep, setMarkedStep] = useState(-1)
  const timer = useSequenceTimer(steps, {
    onPhaseStart: (index) => cue(steps[index].isHold ? 'work' : 'switch'),
    onMark: (index) => {
      setMarkedStep(index)
      cue('mark')
    },
    onDone: () => {
      cue('done')
      onDone()
    },
  })
  const { index, remainingMs } = timer.position
  const step = steps[index]
  const isLast = index === steps.length - 1

  return (
    <SessionSheet>
      <div className={styles.timer}>
        <TimerRing remainingMs={remainingMs} durationMs={step.durationMs} label={step.label} />
        {steps[index + 1] && <p className={styles.next}>Ensuite&nbsp;: {steps[index + 1].label}</p>}
        <p className={styles.mark} aria-live="polite">
          {markedStep === index ? 'Tu as fait le minimum : continue si tu peux, ou arrête-toi.' : ''}
        </p>
      </div>
      <TimerControls timer={timer} skipLabel={isLast ? 'Terminer' : 'Passer'} />
    </SessionSheet>
  )
}

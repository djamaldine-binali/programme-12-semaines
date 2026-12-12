import type { SequenceTimer } from '../lib/useSequenceTimer'
import cocon from './cocon.module.css'
import layout from './sessionLayout.module.css'

export function TimerControls({ timer, skipLabel }: { timer: SequenceTimer; skipLabel: string }) {
  return (
    <div className={layout.actions}>
      <div className={cocon.buttonRow}>
        <button type="button" className={cocon.button} onClick={timer.running ? timer.pause : timer.resume}>
          {timer.running ? 'Pause' : 'Reprendre'}
        </button>
        <button type="button" className={cocon.button} onClick={timer.skipPhase}>
          {skipLabel}
        </button>
      </div>
    </div>
  )
}

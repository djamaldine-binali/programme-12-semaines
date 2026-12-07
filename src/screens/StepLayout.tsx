import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import cocon from '../components/cocon.module.css'
import { Diagram } from '../components/Diagram'
import layout from '../components/sessionLayout.module.css'
import { SessionSheet } from '../components/SessionSheet'
import { VideoFacade } from '../components/VideoFacade'
import type { Exercise } from '../data/types'
import { useFocusOnMount } from '../lib/useFocusOnMount'

interface StepLayoutProps {
  exercise: Exercise
  /** The dose paragraph shown under the exercise name. */
  dose: ReactNode
  note?: string
  isFirst: boolean
  onPrevious: () => void
  /** Without it, there is no "Passer" button. */
  onSkip?: () => void
  /** Main actions, above the previous and skip buttons. */
  children: ReactNode
}

export function StepLayout({ exercise, dose, note, isFirst, onPrevious, onSkip, children }: StepLayoutProps) {
  const headingRef = useFocusOnMount<HTMLHeadingElement>()

  return (
    <>
      <div className={layout.picture}>
        <Diagram exercise={exercise} size="large" />
      </div>

      <SessionSheet>
        <div>
          <h1 ref={headingRef} tabIndex={-1} className={cocon.childTitle}>
            {exercise.name}
          </h1>
          {dose}
        </div>
        <p className={cocon.soft}>{exercise.cue}</p>
        {note && <p className={cocon.muted}>{note}</p>}
        <VideoFacade exercise={exercise} />

        <div className={layout.actions}>
          {children}
          <div className={layout.nav}>
            <button
              type="button"
              className={`${cocon.button} ${cocon.capsule}`}
              onClick={onPrevious}
              disabled={isFirst}
            >
              <ChevronLeft size={18} aria-hidden="true" />
              Précédent
            </button>
            {onSkip && (
              <button type="button" className={`${cocon.button} ${cocon.capsule}`} onClick={onSkip}>
                Passer
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </SessionSheet>
    </>
  )
}

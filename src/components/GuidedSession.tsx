import { useState, type ReactNode } from 'react'
import type { GuidedPhase } from '../lib/guidedPhases'
import { unlockAudio } from '../lib/sound'
import type { SessionKind } from '../lib/storage'
import { useWakeLock } from '../lib/useWakeLock'
import { useLogSession } from '../state/useLogSession'
import cocon from './cocon.module.css'
import { FinishPanel } from './FinishPanel'
import { GuidedRunner } from './GuidedRunner'
import { SessionHeader } from './SessionHeader'
import layout from './sessionLayout.module.css'
import { SessionSheet } from './SessionSheet'

interface GuidedSessionProps {
  title: string
  finishedTitle: string
  kind: SessionKind
  phases: GuidedPhase[]
  /** The h1 and the plan, on the lilac background. */
  heading: ReactNode
  /** What to know before starting, on the sheet. */
  intro: ReactNode
  /** Shown under the timer while the session runs. */
  duringRun?: ReactNode
  markMessage?: string
  offerStretch: boolean
  finishExtras?: (finishedAt: string) => ReactNode
}

export function GuidedSession(props: GuidedSessionProps) {
  const logSession = useLogSession()
  const [stage, setStage] = useState<'intro' | 'running' | 'finished'>('intro')
  const [finishedAt, setFinishedAt] = useState<string | null>(null)
  useWakeLock(stage === 'running')

  function finish() {
    setFinishedAt(logSession(props.kind))
    setStage('finished')
  }

  if (stage === 'finished' && finishedAt) {
    return (
      <FinishPanel title={props.finishedTitle} finishedAt={finishedAt} offerStretch={props.offerStretch}>
        {props.finishExtras?.(finishedAt)}
      </FinishPanel>
    )
  }

  return (
    <div className={layout.screen}>
      <SessionHeader title={props.title} confirmQuit={stage === 'running'} />
      {stage === 'running' ? (
        <GuidedRunner phases={props.phases} markMessage={props.markMessage} onDone={finish}>
          {props.duringRun}
        </GuidedRunner>
      ) : (
        <>
          <div className={layout.lead}>{props.heading}</div>
          <SessionSheet>
            {props.intro}
            <div className={layout.actions}>
              <button
                type="button"
                className={`${cocon.button} ${cocon.primary} ${cocon.block}`}
                onClick={() => {
                  unlockAudio()
                  setStage('running')
                }}
              >
                Démarrer
              </button>
            </div>
          </SessionSheet>
        </>
      )}
    </div>
  )
}

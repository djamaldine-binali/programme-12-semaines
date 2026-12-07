import type { ReactNode } from 'react'
import { program } from '../data/program'
import { navigate } from '../lib/router'
import { withFeeling, type Feeling } from '../lib/storage'
import { useFocusOnMount } from '../lib/useFocusOnMount'
import { useAppState } from '../state/appStateContext'
import cocon from './cocon.module.css'
import styles from './FinishPanel.module.css'
import { OtterMark } from './OtterMark'
import layout from './sessionLayout.module.css'
import { SessionSheet } from './SessionSheet'

const feelings: { value: Feeling; label: string }[] = [
  { value: 'facile', label: 'Facile' },
  { value: 'ok', label: 'Ok' },
  { value: 'dur', label: 'Dur' },
]

interface FinishPanelProps {
  title: string
  finishedAt: string
  offerStretch: boolean
  children?: ReactNode
}

export function FinishPanel({ title, finishedAt, offerStretch, children }: FinishPanelProps) {
  const { state, update } = useAppState()
  const headingRef = useFocusOnMount<HTMLHeadingElement>()
  const feeling = state.log.find((entry) => entry.finishedAt === finishedAt)?.feeling
  const goHome = () => navigate('/', { replace: true })

  return (
    <div className={layout.screen}>
      <div className={layout.picture}>
        <OtterMark size={150} className={styles.otter} />
      </div>

      <SessionSheet>
        <div>
          <h1 ref={headingRef} tabIndex={-1} className={cocon.childTitle}>
            {title}
          </h1>
          <p className={`${cocon.soft} ${styles.saved}`}>C'est noté dans ton suivi.</p>
        </div>

        <fieldset className={cocon.choices}>
          <legend>Comment tu l'as vécue&nbsp;?</legend>
          <div className={cocon.segmented}>
            {feelings.map((option) => (
              <button
                key={option.value}
                type="button"
                className={cocon.segment}
                aria-pressed={feeling === option.value}
                onClick={() => update((previous) => withFeeling(previous, finishedAt, option.value))}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        {children}

        <p className={cocon.note}>
          <strong>Écoute ton corps.</strong> {program.rules.listen_to_body}
        </p>

        <div className={layout.actions}>
          {offerStretch ? (
            <>
              <p className={cocon.help}>{program.rules.stretch_after}</p>
              <button
                type="button"
                className={`${cocon.button} ${cocon.primary} ${cocon.block}`}
                onClick={() => navigate('/routine/etirements', { replace: true })}
              >
                Enchaîner les étirements
              </button>
              <button type="button" className={`${cocon.button} ${cocon.block}`} onClick={goHome}>
                Retour à l'accueil
              </button>
            </>
          ) : (
            <button type="button" className={`${cocon.button} ${cocon.primary} ${cocon.block}`} onClick={goHome}>
              Retour à l'accueil
            </button>
          )}
        </div>
      </SessionSheet>
    </div>
  )
}

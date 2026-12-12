import { useState } from 'react'
import cocon from '../components/cocon.module.css'
import { ScreenHeader } from '../components/ScreenHeader'
import { checkInQuestions, type CheckInField } from '../lib/checkIn'
import { navigate } from '../lib/router'
import { sessionContext } from '../lib/schedule'
import { withCheckIn, type CheckInLevel } from '../lib/storage'
import { useToday } from '../lib/useToday'
import { useAppState } from '../state/appStateContext'
import { ChoiceGroup } from './ChoiceGroup'
import styles from './CheckIn.module.css'

export function CheckIn() {
  const { state, update } = useAppState()
  const today = useToday()
  const { week } = sessionContext(state.startDate, today)
  const previous = state.checkIns.find((checkIn) => checkIn.week === week)
  const [answers, setAnswers] = useState<Partial<Record<CheckInField, CheckInLevel>>>(previous ?? {})
  const complete = checkInQuestions.every((question) => answers[question.field] !== undefined)

  function save() {
    const { energy, hunger, sleep, sessions, recovery } = answers
    if (!energy || !hunger || !sleep || !sessions || !recovery) return
    update((current) => withCheckIn(current, { week, day: today, energy, hunger, sleep, sessions, recovery }))
    navigate('/moi', { replace: true })
  }

  return (
    <>
      <ScreenHeader back={{ label: 'Moi', href: '#/moi' }} title={`Bilan de la semaine ${week}`}>
        <p className={`${cocon.soft} ${styles.intro}`}>
          Une minute pour dire comment tu te sens. Une semaine difficile ne change rien&nbsp;: l'app te propose un
          ajustement seulement si ça dure.
        </p>
      </ScreenHeader>

      <div className={cocon.sheet}>
        <div className={styles.questions}>
          {checkInQuestions.map((question) => (
            <ChoiceGroup
              key={question.field}
              legend={question.question}
              options={question.answers.map((label, index) => ({ value: (index + 1) as CheckInLevel, label }))}
              value={answers[question.field] ?? 0}
              stacked
              onChange={(level) => setAnswers((current) => ({ ...current, [question.field]: level }))}
            />
          ))}
        </div>
        <div className={cocon.stickyBar}>
          <button
            type="button"
            className={`${cocon.button} ${cocon.primary} ${cocon.block}`}
            disabled={!complete}
            onClick={save}
          >
            Enregistrer mon bilan
          </button>
        </div>
      </div>
    </>
  )
}

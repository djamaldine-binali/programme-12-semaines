import { Check } from 'lucide-react'
import cocon from '../components/cocon.module.css'
import { OtterMark } from '../components/OtterMark'
import { ScreenHeader } from '../components/ScreenHeader'
import { sessionKindLabels } from '../lib/activities'
import { formatLongDate } from '../lib/format'
import { describeCompleteWeeks, extraKinds, SESSIONS_PER_WEEK, startedWeeks } from '../lib/progress'
import { useToday } from '../lib/useToday'
import { useAppState } from '../state/appStateContext'
import styles from './History.module.css'

const dayLetters = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const backToMe = { label: 'Moi', href: '#/moi' }

export function History() {
  const { state } = useAppState()
  const today = useToday()
  const weeks = state.startDate ? startedWeeks(state.startDate, today, state.log) : []
  const entries = [...state.log].reverse()

  if (entries.length === 0) {
    return (
      <>
        <ScreenHeader back={backToMe} title="Suivi des séances" />
        <div className={`${cocon.sheet} ${styles.empty}`}>
          <OtterMark size={96} />
          <p>Rien pour l'instant. Chaque séance terminée apparaîtra ici, avec ton ressenti.</p>
          <a href="#/" className={`${cocon.button} ${cocon.primary}`}>
            Voir la séance du jour
          </a>
        </div>
      </>
    )
  }

  return (
    <>
      <ScreenHeader
        back={backToMe}
        title="Suivi des séances"
        subtitle={state.startDate ? describeCompleteWeeks(weeks) : undefined}
      />

      <div className={cocon.sheet}>
        <p className={`${cocon.muted} ${cocon.section}`}>
          Une semaine est complète avec ses {SESSIONS_PER_WEEK} séances principales&nbsp;: les 3 renfos et les 2
          courses. Les marches, la posture, les étirements et la souplesse du matin sont en plus.
        </p>

        {weeks.length > 0 && (
          <section className={cocon.section} aria-labelledby="weeks-title">
            <h2 id="weeks-title">Semaine par semaine</h2>
            <ul className={cocon.list}>
              {weeks.map((week) => (
                <li key={week.week} className={cocon.row}>
                  <div className={styles.weekHeader}>
                    <span className={cocon.rowTitle}>Semaine {week.week}</span>
                    {week.complete ? (
                      <span className={cocon.rowDone}>
                        <Check size={18} aria-hidden="true" /> complète
                      </span>
                    ) : (
                      <span className={cocon.muted}>
                        {week.mainSessionsDone} sur {SESSIONS_PER_WEEK}
                      </span>
                    )}
                  </div>
                  <ol className={styles.days}>
                    {week.days.map(({ day, entries: dayEntries }, index) => {
                      const main = dayEntries.find((entry) => !extraKinds.includes(entry.kind))
                      return (
                        <li key={day} data-done={main ? true : undefined}>
                          <span aria-hidden="true">{dayLetters[index]}</span>
                          <span className="visually-hidden">
                            {formatLongDate(day)}
                            {main ? ` : ${sessionKindLabels[main.kind]}` : ''}
                          </span>
                        </li>
                      )
                    })}
                  </ol>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className={cocon.section} aria-labelledby="log-title">
          <h2 id="log-title">Séances faites</h2>
          <ul className={cocon.list}>
            {entries.map((entry) => (
              <li key={entry.finishedAt} className={cocon.row}>
                <p className={cocon.rowTitle}>{sessionKindLabels[entry.kind]}</p>
                <p className={cocon.muted}>
                  {formatLongDate(entry.day)}
                  {entry.feeling && `, ${entry.feeling}`}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

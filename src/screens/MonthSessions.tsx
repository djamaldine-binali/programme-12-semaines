import { ChevronRight } from 'lucide-react'
import cocon from '../components/cocon.module.css'
import { program } from '../data/program'
import type { SessionId } from '../data/types'
import styles from './Program.module.css'

export function MonthSessions({ month }: { month: number }) {
  return (
    <>
      {(Object.keys(program.sessions) as SessionId[]).map((id) => {
        const session = program.sessions[id]
        return (
          <div key={id}>
            <h3>{session.title}</h3>
            <p className={cocon.muted}>{session.focus}</p>
            <ul className={cocon.list}>
              {session.items.map((item) => {
                const version = item.months[month - 1]
                const previous = month > 1 ? item.months[month - 2] : null
                const exercise = program.exercises[version.exercise]
                const isNewExercise = previous !== null && previous.exercise !== version.exercise
                const isNewDose = previous !== null && !isNewExercise && previous.dose.text !== version.dose.text
                return (
                  <li key={version.exercise + version.month}>
                    <a href={`#/bibliotheque/${exercise.id}`} className={cocon.rowLink}>
                      <span className={cocon.rowText}>
                        <span className={cocon.rowTitle}>{exercise.name}</span>
                        {isNewExercise && <span className={styles.change}>Nouvelle version</span>}
                      </span>
                      <span className={`${cocon.rowValue} ${styles.dose}`}>
                        {version.dose.text}
                        {isNewDose && (
                          <span className={cocon.rowDetail}>
                            Mois {month - 1}&nbsp;: {previous.dose.text}
                          </span>
                        )}
                      </span>
                      <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </>
  )
}

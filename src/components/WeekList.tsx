import { Check, ChevronRight } from 'lucide-react'
import { program } from '../data/program'
import { activityInfo } from '../lib/activities'
import { plannedDaysDone } from '../lib/progress'
import { addDays, weekPlan, weekStart, type DayKey } from '../lib/schedule'
import { useAppState } from '../state/appStateContext'
import cocon from './cocon.module.css'
import styles from './WeekList.module.css'

const shortDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

interface WeekListProps {
  startDate: DayKey
  week: number
  today: DayKey
}

export function WeekList({ startDate, week, today }: WeekListProps) {
  const { state } = useAppState()
  const monday = weekStart(startDate, week)
  const days = weekPlan(week).map((activity) => activityInfo(activity, week, state.runShift))
  const done = plannedDaysDone(
    startDate,
    week,
    days.map((info) => info.kind),
    state.log,
  )

  return (
    <section className={cocon.section} aria-labelledby="week-title">
      <h2 id="week-title">Cette semaine</h2>
      <p className={`${cocon.help} ${styles.hint}`}>
        Touche un jour pour faire sa séance, même si ce n'est pas le bon jour.
      </p>
      <ol className={cocon.list}>
        {days.map((info, weekday) => {
          const day = addDays(monday, weekday)
          return (
            <li key={day}>
              <a href={`#${info.path}`} className={cocon.rowLink} aria-current={day === today ? 'date' : undefined}>
                <span className={styles.day}>
                  <abbr title={program.week_template[weekday].day}>{shortDays[weekday]}</abbr>
                </span>
                <span className={cocon.rowText}>
                  <span className={cocon.rowTitle}>{info.title}</span>
                  <span className={cocon.rowDetail}>{info.summary}</span>
                </span>
                {done[weekday] ? (
                  <span className={cocon.rowDone}>
                    <Check size={20} aria-hidden="true" />
                    Fait
                  </span>
                ) : (
                  <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
                )}
              </a>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

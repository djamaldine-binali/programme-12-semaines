import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import cocon from '../components/cocon.module.css'
import { ScreenHeader } from '../components/ScreenHeader'
import { WeekList } from '../components/WeekList'
import { program } from '../data/program'
import { describeRun, LONG_WALK_S } from '../lib/activities'
import { formatLongDate, formatNumber } from '../lib/format'
import {
  isDeloadWeek,
  monthOfWeek,
  programDay,
  stepsGoal,
  TOTAL_WEEKS,
  weeksReached,
  type ProgramDay,
} from '../lib/schedule'
import { useToday } from '../lib/useToday'
import { useAppState } from '../state/appStateContext'
import { ChoiceGroup } from './ChoiceGroup'
import { MonthSessions } from './MonthSessions'
import styles from './Program.module.css'

const allWeeks = Array.from({ length: TOTAL_WEEKS }, (_, index) => index + 1)
const monthOptions = [1, 2, 3].map((month) => ({ value: month, label: `Mois ${month}` }))

function weeksOfMonth(month: number): number[] {
  return allWeeks.filter((week) => monthOfWeek(week) === month)
}

function headline(day: ProgramDay, startDate: string): string {
  if (day.phase === 'before') return `Début le ${formatLongDate(startDate)}`
  if (day.phase === 'after') return 'Les 12 semaines sont passées'
  return `Semaine ${day.week} sur 12, mois ${day.month}${day.deload ? ', semaine allégée' : ''}`
}

export function Program() {
  const { state } = useAppState()
  const today = useToday()
  const day = state.startDate ? programDay(state.startDate, today) : null
  const [month, setMonth] = useState(day?.phase === 'during' ? day.month : 1)
  const monthWeeks = weeksOfMonth(month)
  const fichesCount = Object.keys(program.exercises).length
  const stretchMinutes = program.stretch_routine.duration_min.join(' à ')
  const morningItems = program.morning_routine.months[month - 1].items

  return (
    <>
      <ScreenHeader title="Séances" subtitle={state.startDate && day ? headline(day, state.startDate) : undefined}>
        {day && (
          <>
            <ol className={styles.weekBar} aria-hidden="true">
              {allWeeks.map((week) => (
                <li
                  key={week}
                  data-reached={week <= weeksReached(day) || undefined}
                  data-deload={isDeloadWeek(week) || undefined}
                />
              ))}
            </ol>
            <p className={`${cocon.help} ${styles.legend}`}>Semaines 4 et 8 allégées.</p>
          </>
        )}
      </ScreenHeader>

      <div className={cocon.sheet}>
        {!state.startDate && (
          <div className={cocon.section}>
            <a href="#/" className={cocon.rowLink}>
              <span className={`${cocon.rowText} ${cocon.rowTitle}`}>Choisir ma date de début</span>
              <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
            </a>
          </div>
        )}

        {state.startDate && day?.phase === 'during' && (
          <WeekList startDate={state.startDate} week={day.week} today={today} />
        )}

        <section className={cocon.section} aria-labelledby="more-title">
          <h2 id="more-title">En plus</h2>
          <ul className={cocon.list}>
            <li>
              <a href="#/routine/souplesse" className={cocon.rowLink}>
                <span className={`${cocon.rowText} ${cocon.rowTitle}`}>Souplesse du matin</span>
                <span className={cocon.rowValue}>{program.morning_routine.duration_min}&nbsp;min</span>
                <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
              </a>
            </li>
            <li>
              <a href="#/routine/etirements" className={cocon.rowLink}>
                <span className={`${cocon.rowText} ${cocon.rowTitle}`}>Étirements</span>
                <span className={cocon.rowValue}>{stretchMinutes}&nbsp;min</span>
                <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
              </a>
            </li>
            <li>
              <a href="#/bibliotheque" className={cocon.rowLink}>
                <span className={`${cocon.rowText} ${cocon.rowTitle}`}>Les {fichesCount} fiches d'exercices</span>
                <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
              </a>
            </li>
          </ul>
        </section>

        <section className={cocon.section} aria-labelledby="month-title">
          <h2 id="month-title">Le programme</h2>
          <div className={styles.body}>
            <ChoiceGroup legend="Mois" options={monthOptions} value={month} onChange={setMonth} />
            <p className={cocon.help}>
              Semaines {monthWeeks[0]} à {monthWeeks.at(-1)} · {formatNumber(stepsGoal(month))} pas par jour
            </p>

            <MonthSessions month={month} />

            <div>
              <h3>Souplesse du matin</h3>
              <p className={cocon.muted}>Tous les jours, vers le grand écart facial</p>
              <ul className={cocon.list}>
                {morningItems.map((item) => (
                  <li key={item.exercise}>
                    <a href={`#/bibliotheque/${item.exercise}`} className={cocon.rowLink}>
                      <span className={`${cocon.rowText} ${cocon.rowTitle}`}>
                        {program.exercises[item.exercise].name}
                      </span>
                      <span className={cocon.rowValue}>{item.dose}</span>
                      <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3>Course du mardi</h3>
              <ul className={cocon.list}>
                {monthWeeks.map((week) => (
                  <li key={week} className={cocon.row}>
                    <p className={cocon.rowTitle}>Semaine {week}</p>
                    <p className={cocon.soft}>
                      {describeRun(week)}
                      {isDeloadWeek(week) && <span className={cocon.muted}> (semaine allégée)</span>}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3>Course facile du samedi</h3>
              <p className={`${cocon.soft} ${styles.paragraph}`}>
                L'étape juste avant celle du mardi (l'étape 1 en semaine 1), sans chercher à aller plus loin.
              </p>
            </div>

            <div>
              <h3>Marche longue du dimanche</h3>
              <p className={`${cocon.soft} ${styles.paragraph}`}>
                {LONG_WALK_S / 60} min à ton rythme, puis les étirements.
              </p>
            </div>
          </div>
        </section>

        <section className={cocon.section} aria-labelledby="rules-title">
          <h2 id="rules-title">Les règles</h2>
          <ul className={cocon.list}>
            <li className={cocon.row}>{program.rules.progression_rule}</li>
            <li className={cocon.row}>{program.rules.deload_rule}</li>
            <li className={cocon.row}>{program.rules.stretch_after}</li>
            <li className={cocon.row}>
              Repos entre les séries&nbsp;: {program.rules.rest_between_sets_s.join(' à ')} s.
            </li>
          </ul>
        </section>

        <section className={cocon.section} aria-labelledby="goals-title">
          <h2 id="goals-title">Ce que vise le programme</h2>
          <div className={styles.body}>
            <div>
              <h3>Affiner</h3>
              <p className={cocon.soft}>{program.meta.goals.affiner}</p>
            </div>
            <div>
              <h3>Muscler</h3>
              <p className={cocon.soft}>{program.meta.goals.muscler}</p>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

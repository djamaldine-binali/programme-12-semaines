import { Check, ChevronRight } from 'lucide-react'
import cocon from '../components/cocon.module.css'
import { OtterMark } from '../components/OtterMark'
import { ScreenHeader } from '../components/ScreenHeader'
import { WaterTracker } from '../components/WaterTracker'
import { meals } from '../data/meals'
import { program } from '../data/program'
import { activityInfo } from '../lib/activities'
import { periodJustStarted } from '../lib/cycle'
import { formatLongDate } from '../lib/format'
import { weekdayOf, type DayKey, type ProgramDay } from '../lib/schedule'
import { useNow } from '../lib/useNow'
import { useWater } from '../lib/useWater'
import { formatLitres } from '../lib/water'
import { useAppState } from '../state/appStateContext'
import styles from './Today.module.css'

type DuringDay = Extract<ProgramDay, { phase: 'during' }>

function greeting(hour: number): string {
  if (hour < 12) return 'Bonjour Amélia'
  if (hour < 18) return 'Bon après\u2011midi Amélia'
  return 'Bonsoir Amélia'
}

interface TodayPlanProps {
  day: DuringDay
  today: DayKey
}

export function TodayPlan({ day, today }: TodayPlanProps) {
  const { state } = useAppState()
  const info = activityInfo(day.activity, day.week, state.runShift)
  const doneToday = state.log.some((entry) => entry.day === today && entry.kind === info.kind)
  const morningDone = state.log.some((entry) => entry.day === today && entry.kind === 'souplesse')
  const todayMeals = meals.days[weekdayOf(today)].meals
  const checkInDue = day.weekday >= 5 && !state.checkIns.some((checkIn) => checkIn.week === day.week)
  const now = useNow()
  const water = useWater(today)

  return (
    <>
      <ScreenHeader
        className={styles.header}
        eyebrow={formatLongDate(today)}
        title={greeting(now.getHours())}
        subtitle={`Semaine ${day.week} sur 12, mois ${day.month}`}
      >
        {periodJustStarted(state.cycle, today) && (
          <p className={styles.cycle}>Tes règles ont commencé. Une séance plus douce compte aussi.</p>
        )}
        <OtterMark size={120} className={styles.otter} />
      </ScreenHeader>

      <div className={cocon.sheet}>
        <section className={`${cocon.section} ${cocon.stack}`} aria-labelledby="today-activity">
          <div>
            <p className={cocon.label}>Ta séance du jour</p>
            <h2 id="today-activity" className={styles.activityTitle}>
              {info.title}
            </h2>
          </div>
          <p className={cocon.soft}>{info.summary}</p>
          {day.deload && <p className={cocon.help}>Semaine allégée&nbsp;: {program.rules.deload_rule}</p>}
          {doneToday ? (
            <p className={styles.done}>
              <Check size={20} aria-hidden="true" /> C'est fait pour aujourd'hui, bravo.
            </p>
          ) : (
            <a href={`#${info.path}`} className={`${cocon.button} ${cocon.primary} ${cocon.block}`}>
              Commencer
            </a>
          )}
        </section>

        <div className={cocon.section}>
          <a href="#/routine/souplesse" className={cocon.rowLink}>
            <span className={cocon.rowText}>
              <span className={cocon.rowTitle}>Souplesse du matin</span>
              <span className={cocon.rowDetail}>
                {morningDone
                  ? "C'est fait pour ce matin"
                  : `${program.morning_routine.duration_min} min, vers le grand écart facial`}
              </span>
            </span>
            {morningDone ? (
              <span className={cocon.rowDone}>
                <Check size={18} aria-hidden="true" />
              </span>
            ) : (
              <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
            )}
          </a>
        </div>

        <section className={cocon.section} aria-labelledby="water-title">
          <div className={cocon.sectionHead}>
            <h2 id="water-title">Eau</h2>
            {water.ready && (
              <p className={styles.waterAmount}>
                <strong>{formatLitres(water.totalMl)}</strong> sur {formatLitres(water.goalMl)}
              </p>
            )}
          </div>
          {water.ready && <WaterTracker water={water} now={now} />}
        </section>

        <section className={cocon.section} aria-labelledby="menu-title">
          <div className={cocon.sectionHead}>
            <h2 id="menu-title">Au menu</h2>
            <a href="#/repas" className={`${cocon.button} ${cocon.capsule}`}>
              Toute la semaine
              <ChevronRight size={18} aria-hidden="true" />
            </a>
          </div>
          <ul className={cocon.list}>
            {todayMeals.map((meal) => {
              const recipe = meals.recipes[meal.recipe]
              return (
                <li key={meal.slot}>
                  <a href={`#/repas/recette/${meal.recipe}`} className={cocon.rowLink}>
                    <span className={`${cocon.thumb} ${cocon.thumbLarge}`}>{recipe.minutes}&nbsp;min</span>
                    <span className={cocon.rowText}>
                      <span className={styles.slot}>{meal.slot}</span>
                      <span className={cocon.rowTitle}>{recipe.title}</span>
                    </span>
                    <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
                  </a>
                </li>
              )
            })}
          </ul>
        </section>

        {checkInDue && (
          <div className={cocon.section}>
            <a href="#/bilan" className={cocon.rowLink}>
              <span className={cocon.rowText}>
                <span className={cocon.rowTitle}>Bilan de la semaine {day.week}</span>
                <span className={cocon.rowDetail}>Une minute pour faire le point</span>
              </span>
              <ChevronRight size={18} aria-hidden="true" className={cocon.chevron} />
            </a>
          </div>
        )}
      </div>
    </>
  )
}

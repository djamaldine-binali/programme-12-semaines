import cocon from '../components/cocon.module.css'
import { ScreenHeader } from '../components/ScreenHeader'
import { describeRun } from '../lib/activities'
import { extraKinds } from '../lib/progress'
import { elapsedWeek, TOTAL_WEEKS, type DayKey } from '../lib/schedule'
import { useAppState } from '../state/appStateContext'
import { OtherSessions } from './OtherSessions'

export function FinishedScreen({ startDate, today }: { startDate: DayKey; today: DayKey }) {
  const { state } = useAppState()
  const sessionsDone = state.log.filter((entry) => !extraKinds.includes(entry.kind)).length
  // Repeated steps push the run plan past week 12: it goes on until step 12 is done.
  const runStep = elapsedWeek(startDate, today) - state.runShift

  return (
    <>
      <ScreenHeader
        eyebrow="Après la semaine 12"
        title="Programme terminé"
        subtitle={
          sessionsDone > 0
            ? `Les 12 semaines sont bouclées, avec ${sessionsDone} séances faites.`
            : 'Les 12 semaines sont passées.'
        }
      />

      <div className={cocon.sheet}>
        {runStep <= TOTAL_WEEKS && (
          <section className={`${cocon.section} ${cocon.stack}`} aria-labelledby="run-title">
            <h2 id="run-title">Ta course continue</h2>
            <p className={cocon.soft}>
              Tu as refait certaines étapes de course. Cette semaine, ta course du mardi est celle de la semaine{' '}
              {runStep}&nbsp;: {describeRun(runStep)}.
            </p>
            <a href="#/course" className={`${cocon.button} ${cocon.primary} ${cocon.block}`}>
              Faire la course
            </a>
          </section>
        )}

        <section className={cocon.section} aria-labelledby="next-title">
          <h2 id="next-title">Et maintenant</h2>
          <p className={cocon.soft}>
            Garde les mêmes habitudes pendant 2 à 4 semaines&nbsp;: les séances du mois 3, tes deux courses, la marche
            du dimanche et tes pas.
          </p>
        </section>

        <section className={cocon.section} aria-labelledby="again-title">
          <h2 id="again-title">Refaire une séance</h2>
          <OtherSessions week={TOTAL_WEEKS} />
        </section>
      </div>
    </>
  )
}

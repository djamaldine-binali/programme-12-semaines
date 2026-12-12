import { useState } from 'react'
import cocon from '../components/cocon.module.css'
import { OtterMark } from '../components/OtterMark'
import { ScreenHeader } from '../components/ScreenHeader'
import { StartDateField } from '../components/StartDateField'
import { program } from '../data/program'
import { isDayKey, mondayOf, upcomingMonday, type DayKey } from '../lib/schedule'
import { useAppState } from '../state/appStateContext'
import styles from './Today.module.css'

export function StartDatePicker({ today }: { today: DayKey }) {
  const { update } = useAppState()
  const [startDate, setStartDate] = useState(() => upcomingMonday(today))

  return (
    <>
      <ScreenHeader className={styles.welcome} title="Ton programme de 12 semaines">
        <p className={`${cocon.soft} ${styles.intro}`}>
          Chaque semaine va du lundi au dimanche&nbsp;: trois renfos, deux courses et deux marches. Tu peux commencer
          n'importe quel jour&nbsp;: l'app te dira chaque jour quoi faire, et tu pourras rattraper une séance quand tu
          veux.
        </p>
        <OtterMark size={96} className={styles.welcomeOtter} />
      </ScreenHeader>

      <div className={cocon.sheet}>
        <div className={cocon.section}>
          <StartDateField value={startDate} onChange={setStartDate} />
        </div>

        <section className={cocon.section} aria-labelledby="equipment-title">
          <h2 id="equipment-title">Ce qu'il te faut</h2>
          <EquipmentList />
        </section>

        <div className={cocon.stickyBar}>
          <button
            type="button"
            className={`${cocon.button} ${cocon.primary} ${cocon.block}`}
            disabled={!isDayKey(startDate)}
            onClick={() => update((state) => ({ ...state, startDate: mondayOf(startDate) }))}
          >
            Commencer le programme
          </button>
        </div>
      </div>
    </>
  )
}

export function EquipmentList() {
  return (
    <ul className={cocon.list}>
      {program.meta.equipment.map((item) => (
        <li key={item} className={cocon.row}>
          {item}
        </li>
      ))}
    </ul>
  )
}

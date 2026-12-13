import cocon from '../components/cocon.module.css'
import { ScreenHeader } from '../components/ScreenHeader'
import { formatLongDate } from '../lib/format'
import type { DayKey } from '../lib/schedule'
import { EquipmentList } from './StartDatePicker'

interface WaitingScreenProps {
  startDate: DayKey
  daysUntilStart: number
}

export function WaitingScreen({ startDate, daysUntilStart }: WaitingScreenProps) {
  return (
    <>
      <ScreenHeader
        eyebrow="Bientôt"
        title={daysUntilStart === 1 ? 'Demain, on commence' : `Encore ${daysUntilStart} jours`}
        subtitle={`Ton programme démarre le ${formatLongDate(startDate)} avec le renfo bas du corps.`}
      />

      <div className={cocon.sheet}>
        <section className={cocon.section} aria-labelledby="equipment-title">
          <h2 id="equipment-title">À préparer</h2>
          <EquipmentList />
        </section>
        <div className={cocon.actions}>
          <a href="#/programme" className={`${cocon.button} ${cocon.primary} ${cocon.block}`}>
            Voir le programme
          </a>
        </div>
      </div>
    </>
  )
}

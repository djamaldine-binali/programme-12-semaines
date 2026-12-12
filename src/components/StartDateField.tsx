import { CircleAlert } from 'lucide-react'
import { useId } from 'react'
import { formatLongDate } from '../lib/format'
import { addDays, isDayKey, mondayOf, weekdayOf, type DayKey } from '../lib/schedule'
import cocon from './cocon.module.css'

export function StartDateField({ value, onChange }: { value: DayKey; onChange: (value: DayKey) => void }) {
  const inputId = useId()
  const messageId = useId()
  const valid = isDayKey(value)

  return (
    <div className={cocon.field}>
      <label htmlFor={inputId}>Date de début</label>
      <input
        id={inputId}
        type="date"
        className={cocon.input}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={!valid}
        aria-describedby={messageId}
      />
      {valid ? (
        <p id={messageId} className={cocon.help}>
          {weekdayOf(value) === 0
            ? `Ta semaine 1 commence le ${formatLongDate(value)}.`
            : `Ta semaine 1 va du ${formatLongDate(mondayOf(value))} au ${formatLongDate(addDays(mondayOf(value), 6))}. Les séances des jours passés restent disponibles.`}
        </p>
      ) : (
        <p id={messageId} className={cocon.error}>
          <CircleAlert size={16} aria-hidden="true" />
          Choisis une date dans le calendrier.
        </p>
      )}
    </div>
  )
}

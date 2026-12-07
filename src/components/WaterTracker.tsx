import { ChevronRight, Plus } from 'lucide-react'
import { BOTTLE_ML, expectedMl, formatCentilitres, formatLitres, GLASS_ML, glasses, suggestedSipMl } from '../lib/water'
import type { WaterDay } from '../lib/useWater'
import cocon from './cocon.module.css'
import styles from './WaterTracker.module.css'

function statusText(goalMl: number, totalMl: number, now: Date): string {
  if (goalMl > 0 && totalMl >= goalMl) return "Objectif atteint pour aujourd'hui."
  const sip = suggestedSipMl(goalMl, totalMl, now)
  if (!sip) return 'Tu es dans les temps.'
  return `À cette heure, vise ${formatLitres(expectedMl(goalMl, now))}. Bois ${formatCentilitres(sip)} maintenant.`
}

export function WaterTracker({ water, now }: { water: WaterDay; now: Date }) {
  const { totalMl, goalMl } = water

  return (
    <div className={cocon.stack}>
      <div
        className={styles.glasses}
        role="progressbar"
        aria-label="Eau bue aujourd'hui"
        aria-valuemin={0}
        aria-valuemax={goalMl}
        aria-valuenow={totalMl}
        aria-valuetext={`${formatLitres(totalMl)} sur ${formatLitres(goalMl)}`}
      >
        {glasses(totalMl, goalMl).map((full, index) => (
          <svg key={index} viewBox="0 0 26 30" width="26" height="30" aria-hidden="true" data-full={full || undefined}>
            <path d="M3 2h20l-2.6 26H5.6z" />
          </svg>
        ))}
      </div>
      <p className={styles.status} aria-live="polite">
        {statusText(goalMl, totalMl, now)}
      </p>
      <div className={`${cocon.buttonRow} ${styles.add}`}>
        <button type="button" className={cocon.button} onClick={() => water.drink(GLASS_ML)}>
          <Plus size={20} aria-hidden="true" />
          <span>
            Un verre <span className={styles.amount}>{formatCentilitres(GLASS_ML)}</span>
          </span>
        </button>
        <button type="button" className={cocon.button} onClick={() => water.drink(BOTTLE_ML)}>
          <Plus size={20} aria-hidden="true" />
          <span>
            Une gourde <span className={styles.amount}>{formatCentilitres(BOTTLE_ML)}</span>
          </span>
        </button>
      </div>
      <div className={styles.links}>
        {water.intakes.length > 0 && (
          <button type="button" className={cocon.textButton} onClick={water.undoLast}>
            Annuler le dernier ({formatCentilitres(water.intakes.at(-1)!.ml)})
          </button>
        )}
        <a href="#/eau" className={`${cocon.textButton} ${styles.settings}`}>
          Objectif et rappels
          <ChevronRight size={18} aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}

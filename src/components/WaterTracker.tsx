import { Plus, Undo2 } from 'lucide-react'
import { useRef } from 'react'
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

const GLASS_PATH = 'M3 2h20l-2.6 26H5.6z'

function Glass({ full }: { full: boolean }) {
  return (
    <svg viewBox="0 0 26 30" width="26" height="30" aria-hidden="true">
      <path className={styles.outline} d={GLASS_PATH} />
      {full && <path className={styles.water} d={GLASS_PATH} />}
    </svg>
  )
}

export function WaterTracker({ water, now }: { water: WaterDay; now: Date }) {
  const { totalMl, goalMl } = water
  const glassButton = useRef<HTMLButtonElement>(null)

  function undoLast() {
    // Undoing the only glass removes the undo button: keep the focus on the glass button instead.
    if (water.intakes.length === 1) requestAnimationFrame(() => glassButton.current?.focus())
    water.undoLast()
  }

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
        {glasses(totalMl, goalMl).map((full, index) =>
          full ? (
            <span key={index} className={styles.glass}>
              <Glass full />
            </span>
          ) : (
            // A shortcut for the thumb: the "Un verre" button below does the same for the keyboard and screen readers.
            <button
              key={index}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className={styles.glass}
              onClick={() => water.drink(GLASS_ML)}
            >
              <Glass full={false} />
            </button>
          ),
        )}
      </div>
      <p className={styles.status} aria-live="polite">
        {statusText(goalMl, totalMl, now)}
      </p>
      <div className={`${cocon.buttonRow} ${styles.add}`}>
        <button ref={glassButton} type="button" className={cocon.button} onClick={() => water.drink(GLASS_ML)}>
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
      {water.intakes.length > 0 && (
        <button type="button" className={`${cocon.button} ${cocon.capsule} ${styles.undo}`} onClick={undoLast}>
          <Undo2 size={18} aria-hidden="true" />
          Annuler le dernier ({formatCentilitres(water.intakes.at(-1)!.ml)})
        </button>
      )}
    </div>
  )
}

import { GlassWater } from 'lucide-react'
import cocon from '../components/cocon.module.css'
import { OtterMark } from '../components/OtterMark'
import layout from '../components/sessionLayout.module.css'
import { SessionSheet } from '../components/SessionSheet'
import { navigate } from '../lib/router'
import { useToday } from '../lib/useToday'
import { useWater } from '../lib/useWater'
import { formatCentilitres, formatLitres } from '../lib/water'
import styles from './WaterReminder.module.css'

/** Opened from a reminder on iPhone, where notifications have no buttons. */
export function WaterReminder({ sipMl: asked }: { sipMl: number }) {
  // The amount comes from the URL: keep it to something a person can drink.
  const sipMl = Math.min(1000, Math.max(50, asked))
  const today = useToday()
  const water = useWater(today)

  function log() {
    water.drink(sipMl)
    navigate('/', { replace: true })
  }

  return (
    <div className={layout.screen}>
      <div className={layout.picture}>
        <OtterMark size={112} className={styles.otter} />
      </div>
      <SessionSheet>
        <div>
          <h1 className={cocon.childTitle}>Bois {formatCentilitres(sipMl)} d'eau</h1>
          {water.ready && (
            <p className={`${cocon.soft} ${styles.status}`}>
              Tu es à {formatLitres(water.totalMl)} sur {formatLitres(water.goalMl)} aujourd'hui.
            </p>
          )}
        </div>
        <div className={layout.actions}>
          <button type="button" className={`${cocon.button} ${cocon.primary} ${cocon.block}`} onClick={log}>
            <GlassWater size={20} aria-hidden="true" />
            Je bois maintenant
          </button>
          <button type="button" className={`${cocon.button} ${cocon.block}`} onClick={log}>
            C'est déjà fait
          </button>
          <a href="#/" className={`${cocon.textButton} ${styles.later}`}>
            Plus tard
          </a>
        </div>
      </SessionSheet>
    </div>
  )
}

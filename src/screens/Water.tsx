import { BellOff, BellRing, CircleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import cocon from '../components/cocon.module.css'
import { ScreenHeader } from '../components/ScreenHeader'
import { currentSubscription, disableReminders, enableReminders, pushSupport } from '../lib/push'
import type { DayKey } from '../lib/schedule'
import { useToday } from '../lib/useToday'
import { useWater } from '../lib/useWater'
import { formatLitres, GOAL_OPTIONS_ML } from '../lib/water'
import { ChoiceGroup } from './ChoiceGroup'

function Reminders({ day }: { day: DayKey }) {
  const support = pushSupport()
  const [subscribed, setSubscribed] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    void currentSubscription().then((subscription) => setSubscribed(subscription !== null))
  }, [])

  async function toggle() {
    setBusy(true)
    setError('')
    try {
      if (subscribed) await disableReminders()
      else await enableReminders(day)
      setSubscribed(!subscribed)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Les rappels ne répondent pas, réessaie plus tard.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-labelledby="reminders-title" className={`${cocon.section} ${cocon.stack}`}>
      <h2 id="reminders-title">Rappels</h2>
      <p className={cocon.soft}>
        Rappels selon ce que tu bois, de 9&nbsp;h à 21&nbsp;h&nbsp;: plus rapprochés quand tu prends du retard, plus
        aucun une fois l'objectif atteint. Chaque notification te dit où tu en es et combien boire. Sur Android, tu peux
        répondre directement dans la notification&nbsp;; sur iPhone, touche-la pour répondre dans l'app.
      </p>
      {support === 'unconfigured' && <p className={cocon.soft}>Les rappels arrivent bientôt dans l'app.</p>}
      {support === 'unsupported' && <p className={cocon.soft}>Ce navigateur ne reçoit pas de notifications.</p>}
      {support === 'needs-install' && (
        <p className={cocon.soft}>
          Sur iPhone, les rappels ne marchent qu'avec l'app sur l'écran d'accueil&nbsp;: dans Safari, touche Partager,
          puis «&nbsp;Sur l'écran d'accueil&nbsp;», et ouvre Amélia depuis son icône.
        </p>
      )}
      {support === 'ready' && subscribed !== null && (
        <button
          type="button"
          className={subscribed ? cocon.button : `${cocon.button} ${cocon.primary} ${cocon.block}`}
          disabled={busy}
          onClick={() => void toggle()}
        >
          {subscribed ? <BellOff size={20} aria-hidden="true" /> : <BellRing size={20} aria-hidden="true" />}
          {subscribed ? 'Couper les rappels' : 'Activer les rappels'}
        </button>
      )}
      {error && (
        <p className={cocon.error} role="alert">
          <CircleAlert size={16} aria-hidden="true" />
          {error}
        </p>
      )}
    </section>
  )
}

export function Water() {
  const today = useToday()
  const water = useWater(today)

  return (
    <>
      <ScreenHeader back={{ label: 'Moi', href: '#/moi' }} title="Eau" />

      <div className={cocon.sheet}>
        <section aria-labelledby="goal-title" className={`${cocon.section} ${cocon.stack}`}>
          <h2 id="goal-title">Objectif du jour</h2>
          {water.ready && (
            <ChoiceGroup
              legend="Litres par jour"
              options={GOAL_OPTIONS_ML.map((ml) => ({ value: ml, label: formatLitres(ml) }))}
              value={water.goalMl}
              onChange={water.setGoal}
            />
          )}
          <p className={cocon.muted}>
            Les repères européens donnent environ 2&nbsp;L d'eau par jour pour une femme, en comptant ce qu'apportent
            les repas. Les jours de séance ou de chaleur, bois un peu plus.
          </p>
        </section>

        <Reminders day={today} />
      </div>
    </>
  )
}

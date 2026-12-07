import { CircleAlert } from 'lucide-react'
import { useId, useRef, useState, type SubmitEvent } from 'react'
import { lastPeriodStart, periodJustStarted } from '../lib/cycle'
import { cycleServerConfigured, readCycleToken, saveCycleToken, syncCycleDays } from '../lib/cycleSync'
import { formatLongDate } from '../lib/format'
import { useToday } from '../lib/useToday'
import { useAppState } from '../state/appStateContext'
import cocon from './cocon.module.css'
import styles from './CycleSettings.module.css'

const sendTime = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

export function CycleSettings() {
  const { state, update } = useAppState()
  const today = useToday()
  const [token, setToken] = useState(readCycleToken)
  const [draft, setDraft] = useState('')
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const updateButton = useRef<HTMLButtonElement>(null)
  const manualButton = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const inputId = useId()
  const helpId = useId()
  const { cycle } = state
  const lastStart = lastPeriodStart(cycle, today)

  async function sync(code: string) {
    setSyncing(true)
    setNotice('')
    try {
      await syncCycleDays(code, update)
      setError('')
      return true
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'La mise à jour a échoué.')
      return false
    } finally {
      setSyncing(false)
    }
  }

  async function saveToken(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = draft.trim()
    if (!code) return
    // The code is kept only once the server accepts it, so a typo never stays saved.
    if (await sync(code)) {
      saveCycleToken(code)
      setToken(code)
      setDraft('')
      setNotice('Code enregistré.')
      // The form is replaced by the update button: keep the focus there instead of losing it.
      requestAnimationFrame(() => updateButton.current?.focus())
    }
  }

  function setManualStart(started: boolean) {
    update((previous) => {
      const others = previous.cycle.manualStarts.filter((day) => day !== today)
      return { ...previous, cycle: { ...previous.cycle, manualStarts: started ? [...others, today] : others } }
    })
    // The button swaps for its opposite: follow it. The start button stays disabled when Health already has a
    // recent period, so the focus falls back on the section title.
    requestAnimationFrame(() => {
      const button = manualButton.current
      if (button && !button.disabled) button.focus()
      else heading.current?.focus()
    })
  }

  function forgetToken() {
    saveCycleToken(null)
    setToken(null)
    setError('')
    setNotice("Code oublié : l'app ne lit plus les dates de Santé.")
  }

  const showShortcut = token !== null || cycleServerConfigured

  return (
    <section className={`${cocon.section} ${cocon.stack}`} aria-labelledby="cycle-title">
      <h2 id="cycle-title" ref={heading} tabIndex={-1}>
        Mon cycle
      </h2>
      {lastStart ? (
        <p>
          Dernières règles : <strong>{formatLongDate(lastStart)}</strong>
        </p>
      ) : (
        <p className={cocon.muted}>Aucune date pour l'instant.</p>
      )}

      {cycle.manualStarts.includes(today) ? (
        <button
          ref={manualButton}
          type="button"
          className={`${cocon.button} ${cocon.block}`}
          onClick={() => setManualStart(false)}
        >
          Annuler : elles n'ont pas commencé aujourd'hui
        </button>
      ) : (
        <button
          ref={manualButton}
          type="button"
          className={`${cocon.button} ${cocon.primary} ${cocon.block}`}
          disabled={periodJustStarted(cycle, today)}
          onClick={() => setManualStart(true)}
        >
          Mes règles ont commencé aujourd'hui
        </button>
      )}

      {showShortcut && <h3 className={styles.subtitle}>Raccourci Santé</h3>}
      {token && (
        <>
          <p className={cocon.muted}>
            {cycle.sentAt
              ? `Dernier envoi du raccourci : ${sendTime.format(new Date(cycle.sentAt))}.`
              : "Le raccourci n'a encore rien envoyé."}
          </p>
          <button
            ref={updateButton}
            type="button"
            className={cocon.button}
            disabled={syncing}
            onClick={() => sync(token)}
          >
            {syncing ? 'Mise à jour…' : 'Mettre à jour maintenant'}
          </button>
        </>
      )}
      {!token && cycleServerConfigured && (
        <form className={cocon.field} onSubmit={saveToken}>
          <label htmlFor={inputId}>Code du raccourci Santé</label>
          <p id={helpId} className={cocon.help}>
            Colle ici le même code que dans le raccourci pour que l'app lise les dates.
          </p>
          <input
            id={inputId}
            type="text"
            className={cocon.input}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-describedby={helpId}
            aria-invalid={error ? true : undefined}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <button type="submit" className={cocon.button} disabled={syncing || !draft.trim()}>
            {syncing ? 'Vérification…' : 'Enregistrer le code'}
          </button>
        </form>
      )}

      <p className={notice ? cocon.muted : 'visually-hidden'} role="status">
        {notice}
      </p>
      {error && (
        <p className={cocon.error} role="alert">
          <CircleAlert size={16} aria-hidden="true" />
          {error}
        </p>
      )}

      {token && (
        <button type="button" className={`${cocon.button} ${cocon.dangerSoft}`} onClick={forgetToken}>
          Oublier le code du raccourci
        </button>
      )}
    </section>
  )
}

import { useId, useRef, useState, type SubmitEvent } from 'react'
import { lastPeriodStart, periodJustStarted } from '../lib/cycle'
import { cycleServerConfigured, readCycleToken, saveCycleToken, syncCycleDays } from '../lib/cycleSync'
import { formatLongDate } from '../lib/format'
import { useToday } from '../lib/useToday'
import { useAppState } from '../state/appStateContext'
import buttons from './buttons.module.css'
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
  const inputId = useId()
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
  }

  function forgetToken() {
    saveCycleToken(null)
    setToken(null)
    setError('')
    setNotice("Code oublié : l'app ne lit plus les dates de Santé.")
  }

  return (
    <section className={`card ${styles.section}`} aria-labelledby="cycle-title">
      <h2 id="cycle-title">Cycle</h2>
      {lastStart ? (
        <p>
          Dernières règles : <strong>{formatLongDate(lastStart)}</strong>
        </p>
      ) : (
        <p className={styles.muted}>Aucune date pour l'instant.</p>
      )}

      {token && (
        <>
          <p className={styles.muted}>
            {cycle.sentAt
              ? `Dernier envoi du raccourci : ${sendTime.format(new Date(cycle.sentAt))}.`
              : "Le raccourci n'a encore rien envoyé."}
          </p>
          <button
            ref={updateButton}
            type="button"
            className={`${buttons.button} ${buttons.secondary}`}
            disabled={syncing}
            onClick={() => sync(token)}
          >
            {syncing ? 'Mise à jour…' : 'Mettre à jour maintenant'}
          </button>
        </>
      )}
      {!token && cycleServerConfigured && (
        <form className={styles.field} onSubmit={saveToken}>
          <label htmlFor={inputId}>Code du raccourci Santé</label>
          <p className={styles.muted}>Colle ici le même code que dans le raccourci pour que l'app lise les dates.</p>
          <input
            id={inputId}
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <button
            type="submit"
            className={`${buttons.button} ${buttons.secondary}`}
            disabled={syncing || !draft.trim()}
          >
            {syncing ? 'Vérification…' : 'Enregistrer le code'}
          </button>
        </form>
      )}

      <p className={notice ? styles.muted : 'visually-hidden'} role="status">
        {notice}
      </p>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {cycle.manualStarts.includes(today) ? (
        <button type="button" className={styles.link} onClick={() => setManualStart(false)}>
          Annuler : elles n'ont pas commencé aujourd'hui
        </button>
      ) : (
        <button
          type="button"
          className={`${buttons.button} ${buttons.secondary}`}
          disabled={periodJustStarted(cycle, today)}
          onClick={() => setManualStart(true)}
        >
          Mes règles ont commencé aujourd'hui
        </button>
      )}
      {token && (
        <button type="button" className={styles.link} onClick={forgetToken}>
          Oublier le code du raccourci
        </button>
      )}
    </section>
  )
}

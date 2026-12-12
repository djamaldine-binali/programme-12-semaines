import { CircleAlert, Volume2 } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import cocon from '../components/cocon.module.css'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ScreenHeader } from '../components/ScreenHeader'
import { StartDateField } from '../components/StartDateField'
import { saveCycleToken } from '../lib/cycleSync'
import { navigate } from '../lib/router'
import { isDayKey, mondayOf } from '../lib/schedule'
import { playCue, unlockAudio } from '../lib/sound'
import {
  defaultState,
  isOldProgramFile,
  parseState,
  type RestSeconds,
  type SavedState,
  type Theme,
} from '../lib/storage'
import { useToday } from '../lib/useToday'
import { useAppState } from '../state/appStateContext'
import { ChoiceGroup } from './ChoiceGroup'
import styles from './Settings.module.css'

const restOptions: { value: RestSeconds; label: string }[] = [
  { value: 60, label: '60 s' },
  { value: 75, label: '75 s' },
  { value: 90, label: '90 s' },
]

const themeOptions: { value: Theme; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
]

function downloadProgress(state: SavedState, today: string) {
  // Health days stay out of a file meant to be shared: the server sends them again after an import.
  const exported = { ...state, cycle: { ...defaultState.cycle, manualStarts: state.cycle.manualStarts } }
  const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `programme-12-semaines-${today}.json`
  link.click()
  // Revoking right away can cancel the download on iOS Safari.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

// Keyed on the saved date so the field resets after an import or a reset.
function StartDateSection() {
  const { state, update } = useAppState()
  const today = useToday()
  const [startDate, setStartDate] = useState(state.startDate ?? today)

  return (
    <section className={`${cocon.section} ${cocon.stack}`} aria-labelledby="start-title">
      <h2 id="start-title">Début du programme</h2>
      <StartDateField value={startDate} onChange={setStartDate} />
      <button
        type="button"
        className={cocon.button}
        disabled={!isDayKey(startDate) || mondayOf(startDate) === state.startDate}
        onClick={() => update((previous) => ({ ...previous, startDate: mondayOf(startDate) }))}
      >
        Enregistrer la date
      </button>
    </section>
  )
}

export function Settings() {
  const { state, update } = useAppState()
  const today = useToday()
  const { settings } = state
  const [pendingImport, setPendingImport] = useState<{ state: SavedState; fromOldProgram: boolean } | null>(null)
  const [importError, setImportError] = useState('')
  const [askingReset, setAskingReset] = useState(false)
  const canVibrate = 'vibrate' in navigator

  function updateSettings(change: Partial<SavedState['settings']>) {
    update((previous) => ({ ...previous, settings: { ...previous.settings, ...change } }))
  }

  async function readImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const text = await file.text()
    const imported = parseState(text)
    if (imported) {
      setImportError('')
      setPendingImport({ state: imported, fromOldProgram: isOldProgramFile(text) })
    } else {
      setImportError("Ce fichier n'est pas une sauvegarde du programme. Choisis le fichier .json exporté depuis l'app.")
    }
  }

  return (
    <>
      <ScreenHeader back={{ label: 'Moi', href: '#/moi' }} title="Réglages" />

      <div className={cocon.sheet}>
        <StartDateSection key={state.startDate ?? 'none'} />

        <section className={`${cocon.section} ${cocon.stack}`} aria-labelledby="session-title">
          <h2 id="session-title">Pendant les séances</h2>
          <ChoiceGroup
            legend="Repos entre les séries"
            options={restOptions}
            value={settings.restSeconds}
            onChange={(restSeconds) => updateSettings({ restSeconds })}
          />
          <ul className={cocon.list}>
            <li>
              <label className={cocon.switchRow}>
                Sons
                <input
                  type="checkbox"
                  role="switch"
                  checked={settings.sound}
                  onChange={(event) => updateSettings({ sound: event.target.checked })}
                />
              </label>
            </li>
            <li>
              <label className={cocon.switchRow}>
                Vibrations
                <input
                  type="checkbox"
                  role="switch"
                  checked={settings.vibration}
                  onChange={(event) => updateSettings({ vibration: event.target.checked })}
                />
              </label>
            </li>
          </ul>
          {!canVibrate && (
            <p className={cocon.help}>Ce navigateur ne gère pas les vibrations (c'est le cas sur iPhone).</p>
          )}
          <button
            type="button"
            className={`${cocon.button} ${cocon.capsule}`}
            onClick={() => {
              unlockAudio()
              playCue('done', settings)
            }}
          >
            <Volume2 size={18} aria-hidden="true" />
            Tester le signal
          </button>
        </section>

        <section className={`${cocon.section} ${cocon.stack}`} aria-labelledby="look-title">
          <h2 id="look-title">Affichage</h2>
          <ChoiceGroup
            legend="Thème"
            options={themeOptions}
            value={settings.theme}
            onChange={(theme) => updateSettings({ theme })}
          />
        </section>

        {state.runShift > 0 && (
          <section className={`${cocon.section} ${cocon.stack}`} aria-labelledby="run-title">
            <h2 id="run-title">Course</h2>
            <p className={cocon.soft}>
              Ta course a {state.runShift} {state.runShift > 1 ? 'semaines' : 'semaine'} de décalage, parce que tu as
              refait ou reculé une étape.
            </p>
            <button
              type="button"
              className={cocon.button}
              onClick={() => update((previous) => ({ ...previous, runShift: 0 }))}
            >
              Remettre la course au calendrier
            </button>
          </section>
        )}

        <section className={`${cocon.section} ${cocon.stack}`} aria-labelledby="data-title">
          <h2 id="data-title">Ta progression</h2>
          <p className={cocon.muted}>
            Elle reste sur ce téléphone. Exporte-la pour la garder ou la passer sur un autre appareil.
          </p>
          <div className={`${cocon.buttonRow} ${styles.files}`}>
            <button type="button" className={cocon.button} onClick={() => downloadProgress(state, today)}>
              Exporter (fichier .json)
            </button>
            <label className={`${cocon.button} ${styles.fileButton}`}>
              Importer un fichier
              <input type="file" accept="application/json,.json" onChange={readImport} className="visually-hidden" />
            </label>
          </div>
          <p className={cocon.help}>Le fichier contient aussi tes bilans et les dates de règles notées à la main.</p>
          {importError && (
            <p className={cocon.error} role="alert">
              <CircleAlert size={16} aria-hidden="true" />
              {importError}
            </p>
          )}
          <button type="button" className={`${cocon.button} ${cocon.dangerSoft}`} onClick={() => setAskingReset(true)}>
            Tout remettre à zéro
          </button>
        </section>
      </div>

      <ConfirmDialog
        open={pendingImport !== null}
        title="Remplacer ta progression ?"
        message={
          pendingImport?.fromOldProgram
            ? "Ce fichier vient de l'ancien programme : seuls tes réglages et ton cycle seront repris. Ta date de début, tes séances et tes bilans sur ce téléphone seront effacés."
            : 'Les séances et réglages de ce fichier remplaceront ceux de ce téléphone.'
        }
        confirmLabel="Remplacer"
        cancelLabel="Annuler"
        onConfirm={() => {
          if (pendingImport) update(() => pendingImport.state)
          setPendingImport(null)
        }}
        onCancel={() => setPendingImport(null)}
      />
      <ConfirmDialog
        open={askingReset}
        title="Tout remettre à zéro ?"
        message="La date de début, les séances faites, les bilans, les dates de règles notées à la main, les réglages et le code du raccourci Santé seront effacés. Exporte d'abord si tu veux les garder (le code n'est pas dans le fichier)."
        confirmLabel="Effacer"
        cancelLabel="Annuler"
        onConfirm={() => {
          update(() => defaultState)
          saveCycleToken(null)
          setAskingReset(false)
          navigate('/')
        }}
        onCancel={() => setAskingReset(false)}
      />
    </>
  )
}

import { useEffect } from 'react'
import { useAppState } from '../state/appStateContext'
import { FUNCTIONS_URL } from './push'
import { isDayKey, type DayKey } from './schedule'
import { timestamp, type SavedState } from './storage'

// Kept apart from the saved state so the progress export never carries the secret.
const TOKEN_KEY = 'p12-cycle-token'
const RESYNC_MS = 60 * 60 * 1000

type Update = (change: (previous: SavedState) => SavedState) => void

export const cycleServerConfigured = Boolean(FUNCTIONS_URL)

export function readCycleToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function saveCycleToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Without storage the code is simply asked again next time.
  }
}

/** Fetches the period days the shortcut sent from Apple Health and stores them. Throws a message to show. */
export async function syncCycleDays(token: string, update: Update): Promise<void> {
  if (!FUNCTIONS_URL) throw new Error("Le serveur n'est pas configuré dans cette version de l'app.")
  const response = await fetch(`${FUNCTIONS_URL}/cycle-days`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  }).catch(() => {
    throw new Error('Impossible de joindre le serveur. Vérifie ta connexion et réessaie.')
  })
  if (response.status === 403) throw new Error('Code refusé : vérifie qu’il est identique à celui du raccourci.')
  if (!response.ok) throw new Error(`Le serveur a répondu ${response.status}. Réessaie plus tard.`)
  const data: unknown = await response.json().catch(() => null)
  if (typeof data !== 'object' || data === null || !('days' in data) || !Array.isArray(data.days)) {
    throw new Error('Réponse inattendue du serveur.')
  }
  const healthDays = data.days.filter((day): day is DayKey => typeof day === 'string' && isDayKey(day))
  const sentAt = 'sentAt' in data ? timestamp(data.sentAt) : null
  update((previous) => ({
    ...previous,
    cycle: { ...previous.cycle, healthDays, sentAt, syncedAt: new Date().toISOString() },
  }))
}

/** Refreshes the Health days when the app opens or comes back to the foreground, at most once an hour. */
export function useCycleBackgroundSync(): void {
  const { state, update } = useAppState()
  const syncedAt = state.cycle.syncedAt

  useEffect(() => {
    const syncIfStale = () => {
      const token = readCycleToken()
      if (!token || document.visibilityState !== 'visible') return
      if (syncedAt && Date.now() - Date.parse(syncedAt) < RESYNC_MS) return
      // Offline or server asleep: the next opening tries again. A lasting problem shows in the settings,
      // where the shortcut's last send date stops moving and « Mettre à jour » reports the error.
      syncCycleDays(token, update).catch(() => {})
    }
    syncIfStale()
    document.addEventListener('visibilitychange', syncIfStale)
    return () => document.removeEventListener('visibilitychange', syncIfStale)
  }, [syncedAt, update])
}

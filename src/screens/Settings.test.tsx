import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { defaultState, type SavedState } from '../lib/storage'
import { findAll, renderScreen, resetScreen, textOf, type Element } from './screenHarness'
import { Settings } from './Settings'

const app = vi.hoisted(() => ({ state: null as unknown as SavedState }))

vi.mock('react', async (importOriginal) => {
  const { fakeUseState } = await import('./screenHarness')
  return { ...(await importOriginal<typeof import('react')>()), useState: fakeUseState }
})
vi.mock('../state/appStateContext', () => ({
  useAppState: () => ({
    state: app.state,
    update: (change: (previous: SavedState) => SavedState) => {
      app.state = change(app.state)
    },
  }),
}))
vi.mock('../lib/useToday', () => ({ useToday: () => '2027-01-20' }))

const render = () => renderScreen(() => Settings())

const current: SavedState = {
  ...defaultState,
  startDate: '2027-01-04',
  log: [{ day: '2027-01-08', kind: 'circuit', finishedAt: '2027-01-08T18:00:00.000Z' }],
  runShift: 1,
}

// What the export button wrote before the 7-day week: health days left out, manual starts kept.
const versionOneExport = JSON.stringify(
  {
    version: 1,
    startDate: '2026-11-23',
    settings: { restSeconds: 60, sound: false, vibration: false, theme: 'dark', servings: 2 },
    log: [{ day: '2026-11-27', kind: 'renfo_A', feeling: 'dur', finishedAt: '2026-11-27T18:00:00.000Z' }],
    runShift: 2,
    checkIns: [{ week: 1, day: '2026-11-29', energy: 1, hunger: 2, sleep: 3, sessions: 1, recovery: 2 }],
    cycle: { healthDays: [], manualStarts: ['2026-12-01'], syncedAt: null, sentAt: null },
  },
  null,
  2,
)

async function importFile(content: string) {
  const input = findAll(render(), (element) => element.type === 'input' && element.props.type === 'file')[0]
  const onChange = input.props.onChange as (event: unknown) => Promise<void>
  await onChange({ target: { files: [new File([content], 'sauvegarde.json')], value: 'sauvegarde.json' } })
}

function replaceDialog(): Element {
  return findAll(render(), (element) => element.type === ConfirmDialog && element.props.confirmLabel === 'Remplacer')[0]
}

describe('Settings import', () => {
  beforeEach(() => {
    resetScreen()
    app.state = current
  })

  it('asks before replacing, then keeps only the settings and the cycle of a version 1 file', async () => {
    await importFile(versionOneExport)
    expect(replaceDialog().props.open).toBe(true)
    expect(replaceDialog().props.message).toBe(
      "Ce fichier vient de l'ancien programme : seuls tes réglages et ton cycle seront repris. Ta date de début, tes séances et tes bilans sur ce téléphone seront effacés.",
    )
    expect(app.state).toBe(current)

    ;(replaceDialog().props.onConfirm as () => void)()
    expect(app.state).toEqual({
      ...defaultState,
      settings: { restSeconds: 60, sound: false, vibration: false, theme: 'dark', servings: 2 },
      cycle: { healthDays: [], manualStarts: ['2026-12-01'], syncedAt: null, sentAt: null },
    })
    expect(replaceDialog().props.open).toBe(false)
  })

  it('keeps the usual message for a file of the 7-day program', async () => {
    await importFile(JSON.stringify(current))
    expect(replaceDialog().props.message).toBe(
      'Les séances et réglages de ce fichier remplaceront ceux de ce téléphone.',
    )
    ;(replaceDialog().props.onConfirm as () => void)()
    expect(app.state).toEqual(current)
  })

  it('leaves the progress alone when the import is cancelled', async () => {
    await importFile(versionOneExport)
    ;(replaceDialog().props.onCancel as () => void)()
    expect(replaceDialog().props.open).toBe(false)
    expect(app.state).toBe(current)
  })

  it('announces a file that is not a progress file and replaces nothing', async () => {
    await importFile('{"version":3,"log":[]}')
    expect(replaceDialog().props.open).toBe(false)
    const alert = findAll(render(), (element) => element.props.role === 'alert')
    expect(alert).toHaveLength(1)
    expect(textOf(alert[0])).toContain("Ce fichier n'est pas une sauvegarde du programme.")
    expect(app.state).toBe(current)
  })
})

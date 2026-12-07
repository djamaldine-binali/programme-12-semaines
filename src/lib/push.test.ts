import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { WaterIntake } from './waterStore'

const store = vi.hoisted(() => ({ intakes: [] as WaterIntake[], goalMl: 2000 }))

vi.mock('./waterStore', () => ({
  intakesOf: vi.fn(async () => store.intakes),
  readGoalMl: vi.fn(async () => store.goalMl),
  saveFunctionsUrl: vi.fn(async () => {}),
}))

const ENDPOINT = 'https://fcm.googleapis.com/fcm/send/abc'
const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{"ok":true}'))

function stubPhone(subscription: { endpoint: string } | null) {
  vi.stubGlobal('window', { Notification: {}, PushManager: {} })
  vi.stubGlobal('navigator', {
    userAgent: '',
    serviceWorker: { ready: Promise.resolve({ pushManager: { getSubscription: async () => subscription } }) },
  })
}

// FUNCTIONS_URL is read when push.ts loads: import it after the environment is set.
async function loadPush() {
  vi.resetModules()
  return import('./push')
}

function sentBody(): Record<string, unknown> {
  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe('https://functions.example/water-status')
  expect(init.method).toBe('POST')
  expect(init.headers).toEqual({ 'Content-Type': 'application/json' })
  return JSON.parse(init.body as string)
}

beforeEach(() => {
  vi.stubEnv('VITE_PUSH_FUNCTIONS_URL', 'https://functions.example')
  vi.stubEnv('VITE_VAPID_PUBLIC_KEY', 'BKey')
  vi.stubGlobal('fetch', fetchMock)
  vi.useFakeTimers({ toFake: ['Date'] })
  store.intakes = []
  store.goalMl = 2000
  fetchMock.mockClear()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('sendWaterStatus', () => {
  it('sends exactly what water-status accepts', async () => {
    vi.setSystemTime(new Date(2027, 0, 4, 15, 0))
    store.intakes = [
      { id: 1, day: '2027-01-04', ml: 250, at: '2027-01-04T08:10:00.000Z' },
      { id: 2, day: '2027-01-04', ml: 500, at: '2027-01-04T12:40:00.000Z' },
    ]
    stubPhone({ endpoint: ENDPOINT })
    await (await loadPush()).sendWaterStatus()

    const body = sentBody()
    // The keys and formats of the zod schema in supabase/functions/water-status/index.ts.
    expect(Object.keys(body).sort()).toEqual(['day', 'endpoint', 'goalMl', 'lastDrinkAt', 'totalMl'])
    expect(body).toEqual({
      endpoint: ENDPOINT,
      day: '2027-01-04',
      totalMl: 750,
      goalMl: 2000,
      lastDrinkAt: '2027-01-04T12:40:00.000Z',
    })
    expect(Number.isInteger(body.totalMl)).toBe(true)
    expect(Number.isInteger(body.goalMl)).toBe(true)
    // z.iso.datetime() refuses an offset other than Z.
    expect(body.lastDrinkAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/)
  })

  it('sends null, not a missing key, before the first glass', async () => {
    vi.setSystemTime(new Date(2027, 0, 4, 9, 0))
    store.goalMl = 1500
    stubPhone({ endpoint: ENDPOINT })
    await (await loadPush()).sendWaterStatus()

    expect(sentBody()).toEqual({ endpoint: ENDPOINT, day: '2027-01-04', totalMl: 0, goalMl: 1500, lastDrinkAt: null })
  })

  it('sends the local day just after midnight, when UTC is still on the day before', async () => {
    vi.setSystemTime(new Date(2027, 0, 5, 0, 30))
    stubPhone({ endpoint: ENDPOINT })
    const { sendWaterStatus } = await loadPush()
    const { intakesOf } = await import('./waterStore')
    await sendWaterStatus()

    expect(sentBody().day).toBe('2027-01-05')
    expect(intakesOf).toHaveBeenLastCalledWith('2027-01-05')
  })

  it('sends nothing from a phone without reminders', async () => {
    stubPhone(null)
    await (await loadPush()).sendWaterStatus()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends nothing when the reminders server is not configured', async () => {
    vi.stubEnv('VITE_PUSH_FUNCTIONS_URL', '')
    stubPhone({ endpoint: ENDPOINT })
    await (await loadPush()).sendWaterStatus()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('fails with the status when the server refuses the request', async () => {
    stubPhone({ endpoint: ENDPOINT })
    fetchMock.mockResolvedValueOnce(new Response('{"error":"Rappels non activés."}', { status: 404 }))
    await expect((await loadPush()).sendWaterStatus()).rejects.toThrow('404')
  })
})

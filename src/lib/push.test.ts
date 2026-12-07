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
  // Back to the default answer: a test may have changed it.
  fetchMock.mockReset()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('sendWaterStatus', () => {
  it('sends exactly what water-status accepts', async () => {
    store.intakes = [
      { id: 1, day: '2027-01-04', ml: 250, at: '2027-01-04T08:10:00.000Z' },
      { id: 2, day: '2027-01-04', ml: 500, at: '2027-01-04T12:40:00.000Z' },
    ]
    stubPhone({ endpoint: ENDPOINT })
    await (await loadPush()).sendWaterStatus('2027-01-04')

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
    store.goalMl = 1500
    stubPhone({ endpoint: ENDPOINT })
    await (await loadPush()).sendWaterStatus('2027-01-04')

    expect(sentBody()).toEqual({ endpoint: ENDPOINT, day: '2027-01-04', totalMl: 0, goalMl: 1500, lastDrinkAt: null })
  })

  it('sends the day the app shows, not the clock day, just after midnight', async () => {
    // The screen still shows the evening's water at 0:30 until useToday catches up.
    vi.setSystemTime(new Date(2027, 0, 5, 0, 30))
    stubPhone({ endpoint: ENDPOINT })
    const { sendWaterStatus } = await loadPush()
    const { intakesOf } = await import('./waterStore')
    await sendWaterStatus('2027-01-04')

    expect(sentBody().day).toBe('2027-01-04')
    expect(intakesOf).toHaveBeenLastCalledWith('2027-01-04')
  })

  it('sends nothing from a phone without reminders', async () => {
    stubPhone(null)
    await (await loadPush()).sendWaterStatus('2027-01-04')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends nothing when the reminders server is not configured', async () => {
    vi.stubEnv('VITE_PUSH_FUNCTIONS_URL', '')
    stubPhone({ endpoint: ENDPOINT })
    await (await loadPush()).sendWaterStatus('2027-01-04')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('lets a refused or lost send go, the next one catches up', async () => {
    stubPhone({ endpoint: ENDPOINT })
    const { sendWaterStatus } = await loadPush()
    fetchMock.mockResolvedValueOnce(new Response('{"error":"Rappels non activés."}', { status: 404 }))
    await expect(sendWaterStatus('2027-01-04')).resolves.toBeUndefined()
    fetchMock.mockResolvedValueOnce(new Response('', { status: 503 }))
    await expect(sendWaterStatus('2027-01-04')).resolves.toBeUndefined()
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(sendWaterStatus('2027-01-04')).resolves.toBeUndefined()
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })
})

describe('enableReminders', () => {
  it('succeeds when the subscription is saved even if the water status is not', async () => {
    const subscription = {
      endpoint: ENDPOINT,
      toJSON: () => ({ endpoint: ENDPOINT, keys: { p256dh: 'p', auth: 'a' } }),
    }
    vi.stubGlobal('Notification', { requestPermission: async () => 'granted' })
    vi.stubGlobal('window', { Notification: {}, PushManager: {} })
    vi.stubGlobal('navigator', {
      userAgent: '',
      serviceWorker: {
        ready: Promise.resolve({
          pushManager: { subscribe: async () => subscription, getSubscription: async () => subscription },
        }),
      },
    })
    const { enableReminders } = await loadPush()
    fetchMock.mockImplementation(async (url: string) =>
      url.endsWith('/water-status') ? new Response('', { status: 500 }) : new Response('{"ok":true}'),
    )
    await expect(enableReminders('2027-01-04')).resolves.toBeUndefined()
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://functions.example/subscribe',
      'https://functions.example/water-status',
    ])
  })
})

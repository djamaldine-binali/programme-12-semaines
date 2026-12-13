import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { App } from './App'

const route = vi.hoisted(() => ({ current: '/' }))

vi.mock('./lib/router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./lib/router')>()),
  useRoute: () => route.current,
}))
vi.mock('./lib/cycleSync', () => ({ useCycleBackgroundSync: () => {} }))
vi.mock('./lib/useWater', () => ({ useWaterStatusSync: () => {} }))
vi.mock('./screens/Today', () => ({ Today: () => 'Today screen' }))
vi.mock('./screens/Workout', () => ({ Workout: ({ sessionId }: { sessionId: string }) => `Workout ${sessionId}` }))
vi.mock('./screens/Run', () => ({ Run: ({ easy }: { easy?: boolean }) => (easy ? 'Easy run' : 'Run') }))
vi.mock('./screens/Routine', () => ({ Routine: ({ kind }: { kind: string }) => `Routine ${kind}` }))

function open(path: string): string {
  route.current = path
  return renderToStaticMarkup(<App />)
}

describe('App routes', () => {
  it('opens each session of the program full screen, without the tab bar', () => {
    for (const id of ['bas', 'haut', 'circuit']) {
      const markup = open(`/seance/${id}`)
      expect(markup).toContain(`Workout ${id}`)
      expect(markup).not.toContain('<nav')
    }
  })

  it('opens the morning routine full screen', () => {
    const markup = open('/routine/souplesse')
    expect(markup).toContain('Routine souplesse')
    expect(markup).not.toContain('<nav')
  })

  it('opens the easy run apart from the Tuesday run', () => {
    expect(open('/course/facile')).toContain('Easy run')
    expect(open('/course')).toMatch(/>Run</)
  })

  it('shows Today for an unknown session, the old A and B sessions included', () => {
    for (const path of [
      '/seance/A',
      '/seance/B',
      '/seance/constructor',
      '/seance/__proto__',
      '/seance/',
      '/seance/bas/2',
    ]) {
      const markup = open(path)
      expect(markup).toContain('Today screen')
      expect(markup).not.toContain('Workout')
    }
  })

  it('shows Today with the tab bar for the old intervals route', () => {
    const markup = open('/fractionne')
    expect(markup).toContain('Today screen')
    expect(markup).toContain('<nav')
  })
})

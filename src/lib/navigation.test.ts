import { describe, expect, it } from 'vitest'
import { activeTab, isSessionRoute, routeDepth, screenEnter, tabs } from './navigation'

describe('isSessionRoute', () => {
  it('covers the sessions and the water reminder', () => {
    expect(isSessionRoute('/seance/bas')).toBe(true)
    expect(isSessionRoute('/seance/circuit')).toBe(true)
    expect(isSessionRoute('/course/facile')).toBe(true)
    expect(isSessionRoute('/routine/etirements')).toBe(true)
    expect(isSessionRoute('/eau/rappel/250')).toBe(true)
    expect(isSessionRoute('/eau')).toBe(false)
    expect(isSessionRoute('/')).toBe(false)
  })

  it('needs a whole amount for the water reminder', () => {
    expect(isSessionRoute('/eau/rappel/')).toBe(false)
    expect(isSessionRoute('/eau/rappel/abc')).toBe(false)
    expect(isSessionRoute('/eau/rappel/250/x')).toBe(false)
  })

  it('does not take a tab screen or an unknown session for a session', () => {
    expect(isSessionRoute('/seance/A')).toBe(false)
    expect(isSessionRoute('/routine')).toBe(false)
    expect(isSessionRoute('/programme')).toBe(false)
    expect(isSessionRoute('/moi')).toBe(false)
  })
})

describe('routeDepth', () => {
  it('puts tabs at 0, their screens at 1 and exercise sheets at 2', () => {
    expect(routeDepth('/')).toBe(0)
    expect(routeDepth('/programme')).toBe(0)
    expect(routeDepth('/repas')).toBe(0)
    expect(routeDepth('/moi')).toBe(0)
    expect(routeDepth('/bibliotheque')).toBe(1)
    expect(routeDepth('/repas/recette/porridge')).toBe(1)
    expect(routeDepth('/reglages')).toBe(1)
    expect(routeDepth('/bibliotheque/squat')).toBe(2)
  })

  it('treats an unknown route as Today', () => {
    expect(routeDepth('/conseils')).toBe(0)
  })
})

describe('screenEnter', () => {
  it('pushes deeper screens and slides back from them', () => {
    expect(screenEnter('/programme', '/bibliotheque')).toBe('push')
    expect(screenEnter('/bibliotheque', '/bibliotheque/squat')).toBe('push')
    expect(screenEnter('/bibliotheque/squat', '/programme')).toBe('back')
  })

  it('fades between tabs and between screens at the same depth', () => {
    expect(screenEnter('/', '/repas')).toBe('fade')
    expect(screenEnter('/suivi', '/bilan')).toBe('fade')
  })

  it('pushes the Me screens from Me and slides back to it', () => {
    for (const child of ['/suivi', '/bilan', '/eau', '/reglages']) {
      expect(screenEnter('/moi', child)).toBe('push')
      expect(screenEnter(child, '/moi')).toBe('back')
    }
  })

  it('pushes the screens Today links to', () => {
    expect(screenEnter('/', '/eau')).toBe('push')
    expect(screenEnter('/', '/bilan')).toBe('push')
    expect(screenEnter('/', '/repas/recette/porridge')).toBe('push')
  })

  it('raises a session as a sheet and fades out of it', () => {
    expect(screenEnter('/programme', '/seance/bas')).toBe('sheet')
    expect(screenEnter('/', '/eau/rappel/250')).toBe('sheet')
    expect(screenEnter('/seance/bas', '/')).toBe('fade')
    expect(screenEnter('/seance/bas', '/routine/etirements')).toBe('sheet')
  })
})

describe('activeTab', () => {
  it('keeps the parent tab active on its child screens', () => {
    expect(activeTab('/')).toBe('today')
    expect(activeTab('/bibliotheque/squat')).toBe('sessions')
    expect(activeTab('/repas/recette/porridge')).toBe('kitchen')
    expect(activeTab('/repas/courses')).toBe('kitchen')
    expect(activeTab('/reglages')).toBe('me')
    expect(activeTab('/bilan')).toBe('me')
  })

  it('falls back on Today, like the screen does', () => {
    expect(activeTab('/conseils')).toBe('today')
  })

  it('puts the former Today and Tracking screens under Me', () => {
    expect(activeTab('/moi')).toBe('me')
    expect(activeTab('/suivi')).toBe('me')
    expect(activeTab('/eau')).toBe('me')
  })

  it('does not match a route that only starts like a tab', () => {
    expect(activeTab('/moisson')).toBe('today')
    expect(activeTab('/programmes')).toBe('today')
    expect(activeTab('/repasse')).toBe('today')
  })
})

describe('tabs', () => {
  it('has the four tabs in order, with Me in place of the tips', () => {
    expect(tabs.map((tab) => [tab.label, tab.paths[0]])).toEqual([
      ["Aujourd'hui", '/'],
      ['Séances', '/programme'],
      ['Cuisine', '/repas'],
      ['Moi', '/moi'],
    ])
    expect(tabs.flatMap((tab) => tab.paths)).not.toContain('/conseils')
  })

  it('gives each screen a single tab', () => {
    const paths = tabs.flatMap((tab) => tab.paths)
    expect(new Set(paths).size).toBe(paths.length)
  })

  it('opens every tab at depth 0 and its other screens deeper, outside the sessions', () => {
    for (const tab of tabs) {
      const [target, ...children] = tab.paths
      expect(routeDepth(target)).toBe(0)
      expect(activeTab(target)).toBe(tab.id)
      for (const child of children) {
        expect(routeDepth(child)).toBeGreaterThan(0)
        expect(isSessionRoute(child)).toBe(false)
      }
    }
  })
})

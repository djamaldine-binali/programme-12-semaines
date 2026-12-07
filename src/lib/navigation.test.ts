import { describe, expect, it } from 'vitest'
import { activeTab, isSessionRoute, routeDepth, screenEnter } from './navigation'

describe('isSessionRoute', () => {
  it('covers the sessions and the water reminder', () => {
    expect(isSessionRoute('/seance/A')).toBe(true)
    expect(isSessionRoute('/routine/etirements')).toBe(true)
    expect(isSessionRoute('/eau/rappel/250')).toBe(true)
    expect(isSessionRoute('/eau')).toBe(false)
    expect(isSessionRoute('/')).toBe(false)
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

  it('raises a session as a sheet and fades out of it', () => {
    expect(screenEnter('/programme', '/seance/A')).toBe('sheet')
    expect(screenEnter('/', '/eau/rappel/250')).toBe('sheet')
    expect(screenEnter('/seance/A', '/')).toBe('fade')
    expect(screenEnter('/seance/A', '/routine/etirements')).toBe('sheet')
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
})

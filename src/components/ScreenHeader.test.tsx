import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { activeTab } from '../lib/navigation'
import { defaultState } from '../lib/storage'
import { ExerciseSheet } from '../screens/ExerciseSheet'
import { Library } from '../screens/Library'
import { Recipe } from '../screens/Recipe'
import { Pantry, Shopping } from '../screens/Shopping'
import { AppStateContext } from '../state/appStateContext'
import { BackButton, ScreenHeader } from './ScreenHeader'
import { SessionHeader } from './SessionHeader'

function render(node: ReactNode): string {
  return renderToStaticMarkup(
    <AppStateContext value={{ state: defaultState, update: () => {} }}>{node}</AppStateContext>,
  )
}

function backLink(markup: string): { href: string; label: string } {
  const link = markup.match(/<a [^>]*aria-label="Retour à [^"]*"[^>]*>/)?.[0] ?? ''
  return { href: link.match(/href="#([^"]*)"/)?.[1] ?? '', label: link.match(/aria-label="([^"]*)"/)?.[1] ?? '' }
}

describe('BackButton', () => {
  it('is a link named after the parent screen, with a hidden icon', () => {
    const markup = renderToStaticMarkup(<BackButton back={{ label: 'Moi', href: '#/moi' }} />)
    expect(markup).toMatch(/^<a href="#\/moi" [^>]*aria-label="Retour à Moi">/)
    expect(markup).toMatch(/<svg [^>]*aria-hidden="true"/)
  })

  it('becomes a button that does not submit, with a neutral name, when it goes back in history', () => {
    const markup = renderToStaticMarkup(<BackButton back={{ onClick: () => {} }} />)
    expect(markup).toMatch(/^<button type="button" [^>]*aria-label="Retour">/)
  })
})

describe('ScreenHeader', () => {
  it('gives the screen a single h1, after the back button', () => {
    const markup = renderToStaticMarkup(<ScreenHeader back={{ label: 'Moi', href: '#/moi' }} title="Eau" />)
    expect(markup.match(/<h1/g)).toHaveLength(1)
    expect(markup.indexOf('aria-label="Retour à Moi"')).toBeLessThan(markup.indexOf('<h1'))
  })
})

describe('child screens', () => {
  const childScreens: { route: string; screen: ReactNode }[] = [
    { route: '/bibliotheque', screen: <Library /> },
    { route: '/repas/courses', screen: <Shopping /> },
    { route: '/repas/placard', screen: <Pantry /> },
  ]

  it('go back to a screen of their own tab', () => {
    for (const { route, screen } of childScreens) {
      const { href } = backLink(render(screen))
      expect(href, route).not.toBe('')
      expect(activeTab(href), route).toBe(activeTab(route))
    }
  })

  it('name the back button in proper French', () => {
    for (const { route, screen } of childScreens) {
      expect(backLink(render(screen)).label, route).not.toMatch(/ à (le|les) /i)
    }
  })
})

describe('screens opened from more than one place', () => {
  it('go back in history, without naming a parent they may not come from', () => {
    for (const screen of [
      <ExerciseSheet key="sheet" id="squat_chaise" />,
      <ExerciseSheet key="missing-sheet" id="inconnu" />,
      <Recipe key="missing-recipe" id="inconnu" />,
    ]) {
      const markup = render(screen)
      expect(markup).toMatch(/<button type="button" [^>]*aria-label="Retour">/)
      expect(markup).not.toContain('Retour à')
    }
  })
})

describe('SessionHeader', () => {
  it('names the close button, whose icon is hidden', () => {
    const markup = render(<SessionHeader title="Séance A" confirmQuit={false} />)
    expect(markup).toMatch(/<button type="button" [^>]*aria-label="Quitter la séance"><svg [^>]*aria-hidden="true"/)
  })
})

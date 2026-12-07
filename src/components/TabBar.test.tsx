import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TabBar } from './TabBar'

function tabLinks(route: string): string[] {
  return renderToStaticMarkup(<TabBar route={route} />).match(/<a [^>]*>.*?<\/a>/g) ?? []
}

function labelOf(link: string): string {
  return (link.match(/<span>(.*?)<\/span>/)?.[1] ?? '').replace('&#x27;', "'")
}

describe('TabBar', () => {
  it('is a named navigation with four links', () => {
    const markup = renderToStaticMarkup(<TabBar route="/" />)
    expect(markup).toMatch(/^<nav [^>]*aria-label="Navigation principale"/)
    expect(tabLinks('/').map(labelOf)).toEqual(["Aujourd'hui", 'Séances', 'Cuisine', 'Moi'])
  })

  it('names each tab by its text and hides the icon', () => {
    for (const link of tabLinks('/')) {
      expect(labelOf(link)).not.toBe('')
      expect(link).toMatch(/<svg [^>]*aria-hidden="true"/)
      expect(link).not.toContain('aria-label')
    }
  })

  it('marks only the tab of the current screen with aria-current', () => {
    const expected: [string, string][] = [
      ['/', "Aujourd'hui"],
      ['/programme', 'Séances'],
      ['/bibliotheque', 'Séances'],
      ['/bibliotheque/squat', 'Séances'],
      ['/repas', 'Cuisine'],
      ['/repas/courses', 'Cuisine'],
      ['/repas/placard', 'Cuisine'],
      ['/repas/recette/porridge', 'Cuisine'],
      ['/moi', 'Moi'],
      ['/suivi', 'Moi'],
      ['/bilan', 'Moi'],
      ['/eau', 'Moi'],
      ['/reglages', 'Moi'],
      ['/conseils', "Aujourd'hui"],
    ]
    for (const [route, tab] of expected) {
      const current = tabLinks(route).filter((link) => link.includes('aria-current="page"'))
      expect(current.map(labelOf), route).toEqual([tab])
    }
  })
})

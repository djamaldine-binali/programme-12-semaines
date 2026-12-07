import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { WaterDay } from '../lib/useWater'
import { WaterTracker } from './WaterTracker'

function waterDay(totalMl: number, goalMl: number): WaterDay {
  return {
    intakes: totalMl > 0 ? [{ id: 1, day: '2027-01-04', ml: totalMl, at: '2027-01-04T10:00:00.000Z' }] : [],
    totalMl,
    goalMl,
    ready: true,
    drink: () => {},
    undoLast: () => {},
    setGoal: () => {},
  }
}

function glassRow(totalMl: number, goalMl: number): string {
  const markup = renderToStaticMarkup(<WaterTracker water={waterDay(totalMl, goalMl)} now={new Date(2027, 0, 4, 14)} />)
  return markup.match(/<div [^>]*role="progressbar".*?<\/div>/)![0]
}

describe('WaterTracker', () => {
  it('makes only the empty glasses tappable', () => {
    const row = glassRow(750, 2000)
    expect(row.match(/<button /g)).toHaveLength(5)
    expect(row.match(/<span /g)).toHaveLength(3)
  })

  it('keeps the tappable glasses out of the tab order and away from screen readers', () => {
    for (const button of glassRow(0, 2000).match(/<button [^>]*>/g)!) {
      expect(button).toContain('tabindex="-1"')
      expect(button).toContain('aria-hidden="true"')
    }
  })

  it('leaves nothing to tap once the goal is reached', () => {
    expect(glassRow(2000, 2000)).not.toContain('<button')
  })

  it('keeps the glass and bottle buttons', () => {
    const markup = renderToStaticMarkup(<WaterTracker water={waterDay(0, 2000)} now={new Date(2027, 0, 4, 14)} />)
    expect(markup).toContain('Un verre')
    expect(markup).toContain('Une gourde')
  })
})

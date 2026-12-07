import { isValidElement, type ReactElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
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

const afternoon = new Date(2027, 0, 4, 14)

function render(water: WaterDay): string {
  return renderToStaticMarkup(<WaterTracker water={water} now={afternoon} />)
}

type Cell = ReactElement<{ onClick?: () => void; role?: string; children?: ReactNode }>

// No DOM in these tests: render the tracker inside a component to read the click handlers of its glasses.
function glassCells(water: WaterDay): Cell[] {
  let tree: ReactNode = null
  function Capture() {
    tree = WaterTracker({ water, now: afternoon })
    return null
  }
  renderToStaticMarkup(<Capture />)
  const progressbar = (function find(node: ReactNode): Cell | undefined {
    if (Array.isArray(node)) return node.map(find).find(Boolean)
    if (!isValidElement<Cell['props']>(node)) return undefined
    if (node.props.role === 'progressbar') return node as Cell
    return find(node.props.children)
  })(tree)
  return progressbar!.props.children as Cell[]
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

  it('logs 25 cl when she taps an empty glass, whichever it is', () => {
    const water = { ...waterDay(750, 2000), drink: vi.fn() }
    const cells = glassCells(water)
    for (const cell of cells.slice(3)) cell.props.onClick!()
    expect(water.drink.mock.calls).toEqual([[250], [250], [250], [250], [250]])
  })

  it('does nothing when she taps a full glass', () => {
    const cells = glassCells(waterDay(750, 2000))
    for (const cell of cells.slice(0, 3)) {
      expect(cell.type).toBe('span')
      expect(cell.props.onClick).toBeUndefined()
    }
  })

  it('treats a glass half filled by a sip as empty', () => {
    // 900 ml: three full glasses and 15 cl in the fourth.
    const water = { ...waterDay(900, 2000), drink: vi.fn() }
    const fourth = glassCells(water)[3]
    expect(fourth.type).toBe('button')
    fourth.props.onClick!()
    expect(water.drink).toHaveBeenCalledWith(250)
  })

  it('leaves nothing to tap above the goal', () => {
    const cells = glassCells(waterDay(3000, 2000))
    expect(cells).toHaveLength(8)
    expect(cells.every((cell) => cell.props.onClick === undefined)).toBe(true)
  })
})

describe('WaterTracker accessibility', () => {
  it('reads the progress in litres', () => {
    const row = glassRow(750, 2000)
    expect(row).toContain('aria-label="Eau bue aujourd&#x27;hui"')
    expect(row).toContain('aria-valuemin="0"')
    expect(row).toContain('aria-valuemax="2000"')
    expect(row).toContain('aria-valuenow="750"')
    expect(row).toContain('aria-valuetext="0,75\u00a0L sur 2\u00a0L"')
  })

  it('keeps the progress value within its range above the goal, and says how much she drank', () => {
    const row = glassRow(2500, 2000)
    expect(row).toContain('aria-valuenow="2000"')
    expect(row).toContain('aria-valuetext="2,5\u00a0L sur 2\u00a0L"')
  })

  it('hides the drawings of the glasses', () => {
    const row = glassRow(750, 2000)
    expect(row.match(/<svg /g)).toHaveLength(8)
    expect(row.match(/<svg [^>]*aria-hidden="true"/g)).toHaveLength(8)
  })

  it('announces the advice politely, and the goal once reached', () => {
    expect(render(waterDay(0, 2000))).toMatch(
      /<p [^>]*aria-live="polite"[^>]*>À cette heure, vise 0,9\u00a0L\. Bois 50\u00a0cl maintenant\.<\/p>/,
    )
    expect(render(waterDay(2000, 2000))).toMatch(
      /aria-live="polite"[^>]*>Objectif atteint pour aujourd&#x27;hui\.<\/p>/,
    )
    expect(render(waterDay(0, 2000)).match(/aria-live=/g)).toHaveLength(1)
  })

  it('names the undo button with the amount it removes, and shows it only after a glass', () => {
    expect(render(waterDay(500, 2000))).toMatch(/<button [^>]*>.*Annuler le dernier \(50\u00a0cl\)<\/button>/)
    expect(render(waterDay(0, 2000))).not.toContain('Annuler')
  })

  it('keeps the glass and bottle buttons reachable and hides their icons', () => {
    const buttons = render(waterDay(750, 2000)).match(/<button [^>]*>/g)!
    const reachable = buttons.filter((button) => !button.includes('tabindex="-1"'))
    expect(reachable).toHaveLength(3)
    for (const button of buttons) expect(button).toContain('type="button"')
    expect(
      render(waterDay(750, 2000))
        .match(/<svg [^>]*lucide[^>]*>/g)!
        .every((icon) => icon.includes('aria-hidden="true"')),
    ).toBe(true)
  })
})

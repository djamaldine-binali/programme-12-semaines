import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ChoiceGroup } from './ChoiceGroup'

const themes = [
  { value: 'auto', label: 'Auto' },
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
]

function render(value: string, stacked = false): string {
  return renderToStaticMarkup(
    <ChoiceGroup legend="Thème" options={themes} value={value} onChange={() => {}} stacked={stacked} />,
  )
}

function radios(markup: string): string[] {
  return markup.match(/<input [^>]*>/g) ?? []
}

describe('ChoiceGroup', () => {
  it('is a fieldset of radios named by its legend', () => {
    const markup = render('light')
    expect(markup).toMatch(/^<fieldset[^>]*><legend>Thème<\/legend>/)
    expect(radios(markup)).toHaveLength(3)
    for (const radio of radios(markup)) {
      expect(radio).toContain('type="radio"')
      expect(radio).toContain('name="Thème"')
    }
  })

  it('names each radio by the label around it', () => {
    const markup = render('light')
    for (const { label } of themes) {
      expect(markup).toMatch(new RegExp(`<label [^>]*><input [^>]*/>${label}</label>`))
    }
  })

  it('checks only the chosen option', () => {
    const checked = radios(render('light')).filter((radio) => radio.includes('checked'))
    expect(checked).toHaveLength(1)
    expect(render('light')).toMatch(/<input [^>]*checked=""[^>]*\/>Clair/)
  })

  it('checks nothing when no answer is given yet', () => {
    expect(radios(render('')).some((radio) => radio.includes('checked'))).toBe(false)
  })

  it('hides the radios of the segmented control but keeps them in the page', () => {
    for (const radio of radios(render('auto'))) {
      expect(radio).toContain('class="visually-hidden"')
      expect(radio).not.toContain('disabled')
    }
  })

  it('shows the radios of the stacked variant, one per list item', () => {
    const markup = render('auto', true)
    expect(markup.match(/<li>/g)).toHaveLength(3)
    for (const radio of radios(markup)) expect(radio).not.toContain('visually-hidden')
  })
})

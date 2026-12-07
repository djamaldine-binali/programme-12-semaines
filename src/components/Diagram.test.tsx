import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { program } from '../data/program'
import { Diagram } from './Diagram'

const exercise = program.exercises.squat_chaise

describe('Diagram', () => {
  it('names the full-size diagram', () => {
    const markup = renderToStaticMarkup(<Diagram exercise={exercise} size="large" />)
    expect(markup).toMatch(/^<div [^>]*role="img" [^>]*aria-label="Schéma/)
  })

  it('hides the thumbnail, whose link already says the name', () => {
    const markup = renderToStaticMarkup(<Diagram exercise={exercise} size="thumb" />)
    expect(markup).toMatch(/^<div [^>]*aria-hidden="true"/)
    expect(markup).not.toContain('role="img"')
    expect(markup).not.toContain('aria-label')
  })
})

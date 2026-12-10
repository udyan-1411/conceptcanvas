import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'

// Renders the homepage to HTML (no browser) as a smoke test.
describe('App (homepage)', () => {
  const html = renderToString(<App />)

  it('shows the branding and headline', () => {
    expect(html).toContain('ConceptCanvas')
    expect(html).toContain('Understand, don’t memorise.')
  })
  it('links to the Function Explorer from the hero, a card and the navigation', () => {
    expect(html.match(/href="#\/explorer"/g).length).toBeGreaterThanOrEqual(3)
  })
  it('shows all four simulation cards with illustrations', () => {
    for (const title of ['Function Explorer', 'Fourier Series', 'Convolution', 'Vector Fields']) {
      expect(html).toContain(title)
    }
    expect(html.match(/<svg/g).length).toBeGreaterThanOrEqual(6) // hero + 4 previews + logo
  })
  it('links to the Fourier Series from its card and the navigation', () => {
    expect(html.match(/href="#\/fourier"/g).length).toBeGreaterThanOrEqual(2)
  })
  it('links to Convolution from its card and the navigation', () => {
    expect(html.match(/href="#\/convolution"/g).length).toBeGreaterThanOrEqual(2)
  })
  it('marks the one unfinished simulation as coming soon', () => {
    expect(html.match(/Coming soon/g)).toHaveLength(1)
  })
  it('has no link for the unfinished simulation', () => {
    expect(html).not.toContain('href="#/vector-fields"')
  })
})
import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import FunctionExplorer from './FunctionExplorer.jsx'

// Renders the whole page to an HTML string (no browser) as a smoke test.
describe('FunctionExplorer', () => {
  const html = renderToString(<FunctionExplorer />)

  it('shows the default equation', () => {
    expect(html).toContain('A*sin(w*x+p)')
  })
  it('renders a KaTeX preview', () => {
    expect(html).toContain('class="katex')
  })
  it('creates one slider per detected parameter (A, w, p)', () => {
    expect(html.match(/type="range"/g)).toHaveLength(3)
  })
  it('lists all example functions', () => {
    for (const label of ['Sinusoid', 'Quadratic', 'Exponential decay', 'Damped oscillation', 'Gaussian']) {
      expect(html).toContain(label)
    }
  })
  it('has both reset buttons and a graph', () => {
    expect(html).toContain('Reset parameters')
    expect(html).toContain('Reset view')
    expect(html).toContain('<canvas')
  })
})
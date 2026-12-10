import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import FourierVisualizer from './FourierVisualizer.jsx'

describe('FourierVisualizer', () => {
  const html = renderToString(<FourierVisualizer />)

  it('shows the three waveform choices and the controls', () => {
    for (const text of ['Square', 'Sawtooth', 'Triangle', 'Play', 'Reset', 'Show target waveform', 'Show individual harmonics']) {
      expect(html).toContain(text)
    }
    expect(html.match(/type="range"/g)).toHaveLength(2)
  })
  it('shows a legend, a KaTeX formula, the spectrum and the graph', () => {
    expect(html).toContain('Target waveform')
    expect(html).toContain('Approximation (N = 5)')
    expect(html).toContain('class="katex')
    expect(html).toContain('Harmonic spectrum')
    expect(html).toContain('<canvas')
  })
  it('includes the educational notes', () => {
    for (const text of ['What a Fourier series does', 'Why more terms help', 'Odd and even harmonics', 'Gibbs phenomenon']) {
      expect(html).toContain(text)
    }
  })
})
import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import ConvolutionVisualizer from './ConvolutionVisualizer.jsx'

describe('ConvolutionVisualizer', () => {
  const html = renderToString(<ConvolutionVisualizer />)

  it('offers the three signal pairs, the shift slider and reset', () => {
    for (const text of ['Two rectangular pulses', 'Pulse and decaying exponential', 'Two decaying exponentials', 'Reset']) {
      expect(html).toContain(text)
    }
    expect(html.match(/type="range"/g)).toHaveLength(1)
  })
  it('shows two graphs, the KaTeX integral and the value at t = 1', () => {
    expect(html.match(/<canvas/g)).toHaveLength(2)
    expect(html).toContain('class="katex')
    expect(html).toContain('Current t = 1.00')
    expect(html).toContain('y(1.00)\\approx 1.000') // the pulses overlap fully at t = 1
  })
  it('explains flip, shift, multiply, integrate', () => {
    for (const word of ['Flip', 'Shift', 'Multiply', 'Integrate']) expect(html).toContain(word)
  })
})
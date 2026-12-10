import { describe, it, expect } from 'vitest'
import { renderGraph } from './renderGraph.js'
import { createView } from './viewport.js'

// A fake canvas context that records every method call, so we can test the
// drawing code without a browser.
function fakeContext() {
  const calls = []
  const state = {}
  const ctx = new Proxy(state, {
    get(target, prop) {
      if (prop === 'calls') return calls
      if (prop in target) return target[prop]
      return (...args) => { calls.push({ name: prop, args }) }
    },
    set(target, prop, value) { target[prop] = value; return true },
  })
  return ctx
}
const count = (ctx, name) => ctx.calls.filter((c) => c.name === name).length
const size = { width: 800, height: 500 }

describe('renderGraph', () => {
  it('draws an empty graph (grid, axes, labels) without functions', () => {
    const ctx = fakeContext()
    renderGraph(ctx, size, createView(), [])
    expect(count(ctx, 'fillRect')).toBe(1) // background
    expect(count(ctx, 'fillText')).toBeGreaterThan(5) // tick labels
    expect(count(ctx, 'lineTo')).toBeGreaterThan(10) // grid lines
  })

  it('draws a curve with lineTo calls in its own colour', () => {
    const ctx = fakeContext()
    const before = (() => { const c = fakeContext(); renderGraph(c, size, createView(), []); return count(c, 'lineTo') })()
    renderGraph(ctx, size, createView(), [{ evaluate: (x) => x * x, color: '#123456' }])
    expect(count(ctx, 'lineTo')).toBeGreaterThan(before + 500)
    expect(ctx.strokeStyle).toBe('#123456')
  })

  it('skips functions marked invisible', () => {
    const withHidden = fakeContext()
    const without = fakeContext()
    renderGraph(withHidden, size, createView(), [{ evaluate: (x) => x, visible: false }])
    renderGraph(without, size, createView(), [])
    expect(count(withHidden, 'lineTo')).toBe(count(without, 'lineTo'))
  })

  it('does not crash on extreme views or awkward functions', () => {
    const functions = [
      { evaluate: (x) => 1 / x },
      { evaluate: Math.tan },
      { evaluate: () => NaN },
      { evaluate: () => Infinity },
      { evaluate: (x) => Math.sin(1 / x) },
    ]
    const views = [
      createView({ scaleX: 1e-3, scaleY: 1e-3 }),
      createView({ scaleX: 1e7, scaleY: 1e7 }),
      createView({ centerX: 1e9, centerY: -1e9 }),
      createView({ scaleX: 1000, scaleY: 0.01 }),
    ]
    for (const view of views) {
      expect(() => renderGraph(fakeContext(), size, view, functions)).not.toThrow()
    }
  })

  it('draws a zero-size canvas without crashing', () => {
    expect(() => renderGraph(fakeContext(), { width: 0, height: 0 }, createView(), [{ evaluate: Math.sin }])).not.toThrow()
  })
})
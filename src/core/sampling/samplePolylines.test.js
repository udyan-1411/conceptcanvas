import { describe, it, expect } from 'vitest'
import { samplePolylines } from './samplePolylines.js'

// A 10 x 10 unit view at 50 pixels per unit (so 500 x 500 pixels).
const view = { xMin: -5, xMax: 5, yMin: -5, yMax: 5, scaleX: 50, scaleY: 50 }
const sample = (f, overrides = {}) => samplePolylines(f, { ...view, ...overrides })

const allPoints = (polylines) => polylines.flat()

describe('samplePolylines: smooth functions', () => {
  it('draws sin(x) as one connected line covering the whole view', () => {
    const lines = sample(Math.sin)
    expect(lines).toHaveLength(1)
    const xs = lines[0].map((p) => p[0])
    expect(Math.min(...xs)).toBeLessThan(-5)
    expect(Math.max(...xs)).toBeGreaterThan(5)
  })

  it('returns points that really lie on the function', () => {
    for (const [x, y] of allPoints(sample((x) => x * x))) {
      expect(y).toBeCloseTo(x * x, 9)
    }
  })

  it('keeps a very steep but continuous line connected (1000x)', () => {
    expect(sample((x) => 1000 * x)).toHaveLength(1)
  })

  it('keeps a corner connected (|x|)', () => {
    expect(sample(Math.abs)).toHaveLength(1)
  })
})

describe('samplePolylines: poles and jumps', () => {
  it('splits 1/x at the pole: no line crosses x = 0', () => {
    const lines = sample((x) => 1 / x)
    expect(lines).toHaveLength(2)
    for (const line of lines) {
      const signs = new Set(line.map(([x]) => Math.sign(x)))
      expect(signs.size).toBe(1)
    }
  })

  it('splits tan(x) at every pole in [-10, 10]', () => {
    // poles at ±π/2, ±3π/2, ±5π/2 (six of them), so seven branches
    expect(sample(Math.tan, { xMin: -10, xMax: 10 })).toHaveLength(7)
  })

  it('does not join the two sides of a jump: floor(x) is flat pieces only', () => {
    const lines = sample(Math.floor, { xMin: -3, xMax: 3 })
    expect(lines.length).toBeGreaterThanOrEqual(6)
    for (const line of lines) {
      const ys = line.map(([, y]) => y)
      expect(Math.min(...ys)).toBe(Math.max(...ys))
    }
  })

  it('splits sign(x) in two at 0', () => {
    expect(sample(Math.sign)).toHaveLength(2)
  })
})

describe('samplePolylines: where the function does not exist', () => {
  it('starts sqrt(x) right at x = 0, not a pixel later', () => {
    const lines = sample(Math.sqrt)
    expect(lines).toHaveLength(1)
    const firstX = lines[0][0][0]
    expect(firstX).toBeGreaterThanOrEqual(0)
    expect(firstX).toBeLessThan(1e-6)
  })

  it('returns nothing for a function that never exists (sqrt(-1 - x^2))', () => {
    expect(sample((x) => Math.sqrt(-1 - x * x))).toEqual([])
  })

  it('treats Infinity and NaN as missing points', () => {
    const lines = sample((x) => (x > 0 ? Infinity : x))
    for (const [x, y] of allPoints(lines)) {
      expect(Number.isFinite(y)).toBe(true)
      expect(x).toBeLessThanOrEqual(0)
    }
  })
})

describe('samplePolylines: safety', () => {
  it('stays within a sane number of evaluations for wild functions', () => {
    let calls = 0
    sample((x) => {
      calls++
      return Math.sin(1 / x)
    })
    expect(calls).toBeLessThan(40000)
  })

  it('never throws for a constant function', () => {
    expect(() => sample(() => 3)).not.toThrow()
    expect(sample(() => 3)).toHaveLength(1)
  })
})
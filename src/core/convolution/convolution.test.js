import { describe, it, expect } from 'vitest'
import katex from 'katex'
import { INTEGRAL_TEX, SIGNAL_PAIRS, buildOutputTable, convolveAt } from './convolution.js'

const TIMES = [-1, 0, 0.3, 0.5, 1, 1.5, 2, 2.5, 3, 4, 6]

describe('convolveAt (numerical integral)', () => {
  for (const pair of SIGNAL_PAIRS) {
    it(`${pair.label}: matches the exact result`, () => {
      for (const t of TIMES) expect(convolveAt(pair.x, pair.h, t)).toBeCloseTo(pair.exact(t), 2)
    })
    it(`${pair.label}: is commutative, x*h = h*x`, () => {
      for (const t of [0.5, 1.5, 3]) {
        expect(convolveAt(pair.x, pair.h, t)).toBeCloseTo(convolveAt(pair.h, pair.x, t), 2)
      }
    })
  }
  it('is zero before the signals overlap', () => {
    expect(convolveAt(SIGNAL_PAIRS[0].x, SIGNAL_PAIRS[0].h, -0.5)).toBe(0)
    expect(convolveAt(SIGNAL_PAIRS[0].x, SIGNAL_PAIRS[0].h, 3.5)).toBe(0)
  })
  it('uses a bounded number of evaluations', () => {
    let calls = 0
    convolveAt((t) => { calls++; return t }, () => 1, 0)
    expect(calls).toBe(6000)
  })
})

describe('known values', () => {
  it('two pulses give a trapezoid: rises to 1 at t = 1, flat until 2, back to 0 at 3', () => {
    const [{ x, h }] = SIGNAL_PAIRS
    expect(convolveAt(x, h, 0.5)).toBeCloseTo(0.5, 2)
    expect(convolveAt(x, h, 1.5)).toBeCloseTo(1, 2)
    expect(convolveAt(x, h, 2.5)).toBeCloseTo(0.5, 2)
  })
  it('pulse * exponential at t = 1 is 1 − e⁻¹', () => {
    const { x, h } = SIGNAL_PAIRS[1]
    expect(convolveAt(x, h, 1)).toBeCloseTo(1 - Math.exp(-1), 2)
  })
  it('two exponentials peak at t = ln 2 with height 1/4', () => {
    const { x, h } = SIGNAL_PAIRS[2]
    expect(convolveAt(x, h, Math.LN2)).toBeCloseTo(0.25, 2)
  })
})

describe('output table', () => {
  it('interpolates close to the exact curve and is clamped outside its range', () => {
    for (const pair of SIGNAL_PAIRS) {
      const table = buildOutputTable(pair.x, pair.h)
      for (const t of TIMES) expect(table.evaluate(t)).toBeCloseTo(pair.exact(t), 1)
      expect(table.evaluate(-100)).toBeCloseTo(0, 6)
      expect(table.evaluate(100)).toBeCloseTo(0, 3)
    }
  })
  it('area under y equals (area of x) × (area of h)', () => {
    const expected = { pulses: 2, 'pulse-exp': 1, 'exp-exp': 0.5 }
    for (const pair of SIGNAL_PAIRS) {
      const { values } = buildOutputTable(pair.x, pair.h)
      const area = values.reduce((sum, v) => sum + v * 0.05, 0)
      expect(area).toBeCloseTo(expected[pair.id], 1)
    }
  })
})

describe('formulas', () => {
  it('are valid KaTeX', () => {
    for (const tex of [INTEGRAL_TEX, ...SIGNAL_PAIRS.map((p) => p.signalsTex)]) {
      expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow()
    }
  })
})
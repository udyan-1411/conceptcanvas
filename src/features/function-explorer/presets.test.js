import { describe, it, expect } from 'vitest'
import { makeEvaluator, parseExpression } from '../../core/expression/index.js'
import { PRESETS } from './presets.js'

const evaluatorFor = (preset) => {
  const { expression } = parseExpression(preset.expression)
  const values = Object.fromEntries(Object.entries(preset.parameters).map(([n, s]) => [n, s.value]))
  return makeEvaluator(expression, values)
}
const preset = (id) => PRESETS.find((p) => p.id === id)

describe('presets', () => {
  for (const p of PRESETS) {
    it(`${p.label}: parses, and has settings for exactly its parameters`, () => {
      const result = parseExpression(p.expression)
      expect(result.ok).toBe(true)
      expect([...result.expression.parameters].sort()).toEqual(Object.keys(p.parameters).sort())
    })
    it(`${p.label}: every slider has a valid range containing its start value`, () => {
      for (const s of Object.values(p.parameters)) {
        expect(s.min).toBeLessThan(s.max)
        expect(s.step).toBeGreaterThan(0)
        expect(s.value).toBeGreaterThanOrEqual(s.min)
        expect(s.value).toBeLessThanOrEqual(s.max)
      }
    })
  }

  it('has unique ids', () => {
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length)
  })

  it('computes the expected values at the start settings', () => {
    expect(evaluatorFor(preset('sinusoid'))(Math.PI / 2)).toBeCloseTo(1, 12)
    expect(evaluatorFor(preset('quadratic'))(3)).toBe(9)
    expect(evaluatorFor(preset('decay'))(0)).toBe(1)
    expect(evaluatorFor(preset('decay'))(1)).toBeCloseTo(Math.exp(-1), 12)
    expect(evaluatorFor(preset('damped'))(0)).toBe(1)
    expect(evaluatorFor(preset('gaussian'))(0)).toBe(1)
    expect(evaluatorFor(preset('gaussian'))(1)).toBeCloseTo(Math.exp(-0.5), 12)
  })
})
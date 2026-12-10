import { describe, it, expect } from 'vitest'
import { buildFunctions } from './buildFunctions.js'
import { initialState } from './fourierState.js'

const base = { ...initialState, terms: 6 }

describe('buildFunctions', () => {
  it('draws the target and the approximation by default, approximation last (on top)', () => {
    const curves = buildFunctions(base)
    expect(curves).toHaveLength(2)
    expect(curves[1].width).toBe(3)
  })
  it('can hide the target', () => {
    expect(buildFunctions({ ...base, showTarget: false })).toHaveLength(1)
  })
  it('adds one curve per non-zero harmonic (square wave: odd only)', () => {
    expect(buildFunctions({ ...base, showHarmonics: true })).toHaveLength(2 + 3) // n = 1, 3, 5
    expect(buildFunctions({ ...base, waveform: 'sawtooth', showHarmonics: true })).toHaveLength(2 + 6)
  })
  it('evaluates the approximation and the target', () => {
    const [target, approximation] = buildFunctions(base)
    expect(target.evaluate(Math.PI / 2)).toBe(1)
    expect(approximation.evaluate(0)).toBeCloseTo(0, 12)
  })
})
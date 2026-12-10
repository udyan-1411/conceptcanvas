import { describe, it, expect } from 'vitest'
import { computeTicks, formatTick, minorDivisions, multiplesInRange, niceStep } from './ticks.js'

describe('niceStep', () => {
  it('rounds to 1, 2 or 5 times a power of ten', () => {
    expect(niceStep(0.37)).toBeCloseTo(0.5, 12)
    expect(niceStep(130)).toBe(100)
    expect(niceStep(1.9)).toBe(2)
    expect(niceStep(4)).toBe(5)
    expect(niceStep(8)).toBe(10)
    expect(niceStep(0.0031)).toBeCloseTo(0.002, 12)
  })
  it('leaves exact powers of ten alone', () => {
    for (const p of [1e-6, 0.001, 0.1, 1, 10, 1000, 1e9]) expect(niceStep(p)).toBeCloseTo(p, 12 - Math.max(0, Math.log10(p)))
  })
  it('falls back to 1 for invalid input', () => {
    expect(niceStep(0)).toBe(1)
    expect(niceStep(-5)).toBe(1)
    expect(niceStep(NaN)).toBe(1)
  })
})

describe('multiplesInRange', () => {
  it('lists the multiples inside the range, inclusive', () => {
    expect(multiplesInRange(-1, 1, 0.5)).toEqual([-1, -0.5, 0, 0.5, 1])
  })
  it('has no floating-point noise', () => {
    expect(multiplesInRange(0, 1, 0.1)).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1])
  })
  it('works for ranges that do not contain 0', () => {
    expect(multiplesInRange(97, 103, 2)).toEqual([98, 100, 102])
  })
  it('returns an empty list for invalid input', () => {
    expect(multiplesInRange(0, 10, 0)).toEqual([])
    expect(multiplesInRange(NaN, 10, 1)).toEqual([])
  })
})

describe('computeTicks', () => {
  it('chooses roughly 90 px between major lines', () => {
    const { step } = computeTicks(-8, 8, 60) // 90/60 = 1.5 units -> nice step 1 or 2
    expect([1, 2]).toContain(step)
  })
  it('adapts when zoomed in a lot', () => {
    const { step, major } = computeTicks(-0.01, 0.01, 40000)
    expect(step).toBeCloseTo(0.002, 12)
    expect(major).toContain(0)
  })
  it('adapts when zoomed out a lot', () => {
    expect(computeTicks(-5000, 5000, 0.1).step).toBe(1000)
  })
  it('minor lines never duplicate major lines', () => {
    const { major, minor } = computeTicks(-10, 10, 50)
    for (const v of minor) expect(major).not.toContain(v)
    expect(minor.length).toBeGreaterThan(0)
  })
  it('uses 4 minor divisions for steps starting with 2, otherwise 5', () => {
    expect(minorDivisions(2)).toBe(4)
    expect(minorDivisions(0.02)).toBe(4)
    expect(minorDivisions(1)).toBe(5)
    expect(minorDivisions(5)).toBe(5)
  })
})

describe('formatTick', () => {
  it('uses just enough decimals for the step', () => {
    expect(formatTick(2, 1)).toBe('2')
    expect(formatTick(0.5, 0.5)).toBe('0.5')
    expect(formatTick(0.25, 0.05)).toBe('0.25')
    expect(formatTick(0.002, 0.002)).toBe('0.002')
  })
  it('uses a real minus sign and never prints -0', () => {
    expect(formatTick(-3, 1)).toBe('\u22123')
    expect(formatTick(0, 1)).toBe('0')
    expect(formatTick(-0, 1)).toBe('0')
  })
  it('switches to scientific notation for huge and tiny numbers', () => {
    expect(formatTick(2000000, 1000000)).toBe('2e6')
    expect(formatTick(0.00002, 0.00001)).toBe('2e\u22125')
    expect(formatTick(-2500000, 500000)).toBe('\u22122.5e6')
  })
})
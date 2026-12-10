import { describe, it, expect } from 'vitest'
import katex from 'katex'
import {
  GIBBS_FRACTION, WAVEFORM_IDS, coefficient, formulaTex, harmonic, partialSum, spectrum, targetValue,
} from './fourier.js'

const PI = Math.PI

describe('target waveforms', () => {
  it('square wave is +A on (0, π) and −A on (−π, 0)', () => {
    expect(targetValue('square', PI / 2, 2)).toBe(2)
    expect(targetValue('square', -PI / 2, 2)).toBe(-2)
  })
  it('sawtooth rises linearly from −A to A', () => {
    expect(targetValue('sawtooth', 0)).toBe(0)
    expect(targetValue('sawtooth', PI / 2, 2)).toBeCloseTo(1, 12)
    expect(targetValue('sawtooth', -PI / 2, 2)).toBeCloseTo(-1, 12)
  })
  it('triangle peaks at ±A and is zero at 0 and π', () => {
    expect(targetValue('triangle', PI / 2, 3)).toBeCloseTo(3, 12)
    expect(targetValue('triangle', -PI / 2, 3)).toBeCloseTo(-3, 12)
    expect(targetValue('triangle', 0)).toBeCloseTo(0, 12)
    expect(targetValue('triangle', PI)).toBeCloseTo(0, 12)
  })
  it('all waveforms are periodic with period 2π and odd', () => {
    for (const type of WAVEFORM_IDS) {
      for (const x of [0.3, 1.1, 2.5]) {
        expect(targetValue(type, x + 2 * PI)).toBeCloseTo(targetValue(type, x), 9)
        expect(targetValue(type, -x)).toBeCloseTo(-targetValue(type, x), 9)
      }
    }
  })
  it('rejects unknown waveforms', () => {
    expect(() => targetValue('sine', 0)).toThrow(/Unknown waveform/)
  })
})

describe('coefficients', () => {
  it('square: 4/(πn) for odd n, 0 for even n', () => {
    expect(coefficient('square', 1)).toBeCloseTo(4 / PI, 12)
    expect(coefficient('square', 2)).toBe(0)
    expect(coefficient('square', 3)).toBeCloseTo(4 / (3 * PI), 12)
  })
  it('sawtooth: alternating signs, 2/(πn)', () => {
    expect(coefficient('sawtooth', 1)).toBeCloseTo(2 / PI, 12)
    expect(coefficient('sawtooth', 2)).toBeCloseTo(-1 / PI, 12)
    expect(coefficient('sawtooth', 3)).toBeCloseTo(2 / (3 * PI), 12)
  })
  it('triangle: odd n only, alternating signs, 8/(π²n²)', () => {
    expect(coefficient('triangle', 1)).toBeCloseTo(8 / (PI * PI), 12)
    expect(coefficient('triangle', 2)).toBe(0)
    expect(coefficient('triangle', 3)).toBeCloseTo(-8 / (9 * PI * PI), 12)
    expect(coefficient('triangle', 5)).toBeCloseTo(8 / (25 * PI * PI), 12)
  })
  it('scale linearly with the amplitude', () => {
    for (const type of WAVEFORM_IDS) expect(coefficient(type, 3, 2.5)).toBeCloseTo(2.5 * coefficient(type, 3, 1), 12)
  })
  it('rejects invalid n', () => {
    expect(() => coefficient('square', 0)).toThrow()
    expect(() => coefficient('square', 1.5)).toThrow()
  })
})

describe('partial sums', () => {
  it('N = 1 is the fundamental: b₁ sin(x)', () => {
    expect(partialSum('square', 1, 0.7)).toBeCloseTo((4 / PI) * Math.sin(0.7), 12)
  })
  it('equals the sum of its harmonics', () => {
    const x = 1.3
    const byHand = harmonic('sawtooth', 1, x) + harmonic('sawtooth', 2, x) + harmonic('sawtooth', 3, x)
    expect(partialSum('sawtooth', 3, x)).toBeCloseTo(byHand, 12)
  })
  it('the square wave gains nothing from even harmonics', () => {
    expect(partialSum('square', 2, 0.9)).toBeCloseTo(partialSum('square', 1, 0.9), 12)
    expect(partialSum('triangle', 4, 0.9)).toBeCloseTo(partialSum('triangle', 3, 0.9), 12)
  })
  it('is odd, 2π-periodic and zero at 0 and π', () => {
    for (const type of WAVEFORM_IDS) {
      expect(partialSum(type, 9, -0.8)).toBeCloseTo(-partialSum(type, 9, 0.8), 12)
      expect(partialSum(type, 9, 0.8 + 2 * PI)).toBeCloseTo(partialSum(type, 9, 0.8), 9)
      expect(partialSum(type, 9, 0)).toBeCloseTo(0, 12)
      expect(partialSum(type, 9, PI)).toBeCloseTo(0, 9)
    }
  })
  it('scales linearly with the amplitude', () => {
    expect(partialSum('triangle', 7, 0.6, 3)).toBeCloseTo(3 * partialSum('triangle', 7, 0.6, 1), 12)
  })
  it('converges to the target away from jumps', () => {
    expect(partialSum('square', 2001, PI / 2)).toBeCloseTo(1, 3)
    expect(partialSum('sawtooth', 2001, PI / 2)).toBeCloseTo(0.5, 3)
    expect(partialSum('triangle', 201, PI / 4)).toBeCloseTo(targetValue('triangle', PI / 4), 4)
  })
  it('the triangle converges faster than the square (error at N = 11)', () => {
    const x = 1.0
    const squareError = Math.abs(partialSum('square', 11, x) - targetValue('square', x))
    const triangleError = Math.abs(partialSum('triangle', 11, x) - targetValue('triangle', x))
    expect(triangleError).toBeLessThan(squareError)
  })
  it('Parseval: the square wave has mean square A², which Σ bₙ²/2 approaches', () => {
    let sum = 0
    for (let n = 1; n <= 4000; n++) sum += coefficient('square', n, 2) ** 2 / 2
    expect(sum).toBeCloseTo(4, 2)
  })
})

describe('Gibbs phenomenon', () => {
  it('the square-wave overshoot is about 9% of the jump, however many terms are used', () => {
    for (const terms of [51, 301]) {
      let peak = 0
      for (let i = 1; i < 4000; i++) peak = Math.max(peak, partialSum('square', terms, (i / 4000) * (PI / 2)))
      // jump from −1 to +1 is 2, so the peak is about 1 + 2 · 0.0895
      expect(peak).toBeCloseTo(1 + 2 * GIBBS_FRACTION, 1)
      expect(peak).toBeGreaterThan(1.15)
    }
  })
  it('the continuous triangle wave never overshoots', () => {
    let peak = 0
    for (let i = 0; i < 2000; i++) peak = Math.max(peak, partialSum('triangle', 15, (i / 2000) * PI))
    expect(peak).toBeLessThanOrEqual(1)
  })
})

describe('spectrum and formulas', () => {
  it('is normalised to the first harmonic, with zeros at even harmonics for the square wave', () => {
    const s = spectrum('square', 5)
    expect(s[0]).toBe(1)
    expect(s[1]).toBe(0)
    expect(s[2]).toBeCloseTo(1 / 3, 12)
  })
  it('the sawtooth uses every harmonic, falling like 1/n', () => {
    const s = spectrum('sawtooth', 4)
    expect(s[1]).toBeCloseTo(1 / 2, 12)
    expect(s[3]).toBeCloseTo(1 / 4, 12)
  })
  it('formulas fill in N, differ per waveform and are valid KaTeX', () => {
    const texts = WAVEFORM_IDS.map((type) => formulaTex(type, 7))
    expect(new Set(texts).size).toBe(3)
    for (const tex of texts) {
      expect(tex).toContain('^{7}')
      expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow()
    }
  })
})
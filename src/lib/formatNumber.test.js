import { describe, it, expect } from 'vitest'
import { formatNumber } from './formatNumber.js'

describe('formatNumber', () => {
  it('removes floating-point noise', () => {
    expect(formatNumber(0.1 + 0.2)).toBe('0.3')
    expect(formatNumber(1.5)).toBe('1.5')
    expect(formatNumber(-0)).toBe('0')
  })
  it('keeps large and small numbers readable', () => {
    expect(formatNumber(1234567)).toBe('1234570')
    expect(formatNumber(0.000001)).toBe('0.000001')
  })
})
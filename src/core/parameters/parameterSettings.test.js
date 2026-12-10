import { describe, it, expect } from 'vitest'
import {
  buildSettings, createSetting, reconcileSettings, resetAll, resetSetting,
  setRange, setValue, settingsToValues,
} from './parameterSettings.js'

describe('createSetting / buildSettings', () => {
  it('uses value 1 and range -10..10 by default', () => {
    const s = createSetting()
    expect([s.value, s.min, s.max, s.step]).toEqual([1, -10, 10, 0.1])
  })
  it('applies per-name overrides', () => {
    const settings = buildSettings(['A', 'k'], { k: { value: 0.2, min: 0, max: 2, step: 0.05 } })
    expect(settings.A.value).toBe(1)
    expect(settings.k).toMatchObject({ value: 0.2, min: 0, max: 2, step: 0.05 })
  })
})

describe('reconcileSettings', () => {
  it('keeps existing parameters, adds new ones, drops removed ones', () => {
    const before = { A: setValue(createSetting(), 3), p: createSetting() }
    const after = reconcileSettings(before, ['A', 'w'])
    expect(Object.keys(after)).toEqual(['A', 'w'])
    expect(after.A.value).toBe(3)
    expect(after.w.value).toBe(1)
  })
})

describe('setValue', () => {
  it('sets the value', () => {
    expect(setValue(createSetting(), 2.5).value).toBe(2.5)
  })
  it('widens the range when the value is outside it', () => {
    const s = setValue(createSetting(), 25)
    expect([s.value, s.min, s.max]).toEqual([25, -10, 25])
  })
  it('ignores NaN, Infinity and non-numbers', () => {
    const s = createSetting()
    expect(setValue(s, NaN)).toBe(s)
    expect(setValue(s, Infinity)).toBe(s)
    expect(setValue(s, '5')).toBe(s)
  })
})

describe('setRange', () => {
  it('changes min, max and step', () => {
    expect(setRange(createSetting(), { min: 0, max: 5, step: 0.5 })).toMatchObject({ min: 0, max: 5, step: 0.5 })
  })
  it('keeps the value inside the new range', () => {
    expect(setRange(createSetting({ value: 8 }), { max: 5 }).value).toBe(5)
  })
  it('ignores invalid ranges', () => {
    const s = createSetting()
    expect(setRange(s, { min: 5, max: 5 })).toBe(s)
    expect(setRange(s, { min: 6, max: 2 })).toBe(s)
    expect(setRange(s, { step: 0 })).toBe(s)
    expect(setRange(s, { step: -1 })).toBe(s)
    expect(setRange(s, { min: NaN })).toBe(s)
  })
})

describe('reset and values', () => {
  it('resets value and range to the initial ones', () => {
    const changed = setRange(setValue(createSetting({ value: 2 }), 50), { step: 1 })
    expect(resetSetting(changed)).toMatchObject({ value: 2, min: -10, max: 10, step: 0.1 })
  })
  it('resets every parameter', () => {
    const settings = { A: setValue(createSetting(), 4), w: setValue(createSetting(), -2) }
    expect(settingsToValues(resetAll(settings))).toEqual({ A: 1, w: 1 })
  })
  it('extracts plain values', () => {
    expect(settingsToValues({ A: createSetting({ value: 3 }) })).toEqual({ A: 3 })
  })
})
import { describe, it, expect } from 'vitest'
import { emptyState, explorerReducer } from './explorerState.js'
import { PRESETS } from './presets.js'

const run = (state, ...actions) => actions.reduce(explorerReducer, state)
const setText = (text) => ({ type: 'SET_TEXT', text })
const start = () => run(emptyState, setText('A*sin(w*x+p)'))

describe('SET_TEXT', () => {
  it('detects parameters and creates a slider setting for each', () => {
    const state = start()
    expect(state.expression.parameters).toEqual(['A', 'w', 'p'])
    expect(Object.keys(state.settings)).toEqual(['A', 'w', 'p'])
    expect(state.error).toBeNull()
  })
  it('keeps slider values when the expression is edited', () => {
    const state = run(start(), { type: 'SET_VALUE', name: 'A', value: 3 }, setText('A*sin(w*x)'))
    expect(Object.keys(state.settings)).toEqual(['A', 'w']) // p disappeared
    expect(state.settings.A.value).toBe(3)
  })
  it('gives new parameters default values', () => {
    const state = run(start(), setText('A*sin(w*x+p)+c'))
    expect(state.settings.c.value).toBe(1)
  })
  it('reports an error but keeps the last valid expression and settings', () => {
    const good = run(start(), { type: 'SET_VALUE', name: 'A', value: 2 })
    const bad = run(good, setText('A*sin(w*x+'))
    expect(bad.error.code).toBe('SYNTAX')
    expect(bad.text).toBe('A*sin(w*x+')
    expect(bad.expression).toBe(good.expression)
    expect(bad.settings).toBe(good.settings)
  })
  it('clears the error once the text is valid again', () => {
    expect(run(start(), setText('sin('), setText('sin(x)')).error).toBeNull()
  })
  it('explains Asin(wx+p) instead of crashing', () => {
    expect(run(start(), setText('Asin(wx+p)')).error.message).toContain('A*sin(...)')
  })
  it('treats empty text as "no function" without an error', () => {
    const state = run(start(), setText('   '))
    expect(state.expression).toBeNull()
    expect(state.error).toBeNull()
  })
})

describe('slider actions', () => {
  it('SET_VALUE does not recompile: the expression object is unchanged', () => {
    const before = start()
    const after = run(before, { type: 'SET_VALUE', name: 'w', value: 4 })
    expect(after.expression).toBe(before.expression)
    expect(after.settings.w.value).toBe(4)
  })
  it('SET_VALUE outside the range widens the range', () => {
    expect(run(start(), { type: 'SET_VALUE', name: 'A', value: 50 }).settings.A.max).toBe(50)
  })
  it('SET_RANGE updates min, max and step', () => {
    const s = run(start(), { type: 'SET_RANGE', name: 'A', changes: { min: 0, max: 4, step: 0.5 } }).settings.A
    expect([s.min, s.max, s.step]).toEqual([0, 4, 0.5])
  })
  it('ignores actions for unknown parameters', () => {
    const state = start()
    expect(run(state, { type: 'SET_VALUE', name: 'zzz', value: 1 })).toBe(state)
  })
  it('RESET_PARAMETERS restores values and ranges', () => {
    const state = run(
      start(),
      { type: 'SET_VALUE', name: 'A', value: 4 },
      { type: 'SET_RANGE', name: 'w', changes: { min: 0, max: 3 } },
      { type: 'RESET_PARAMETERS' },
    )
    expect(state.settings.A.value).toBe(1)
    expect(state.settings.w.max).toBe(10)
  })
})

describe('APPLY_PRESET', () => {
  it('loads the text, expression and preset slider ranges', () => {
    const damped = PRESETS.find((p) => p.id === 'damped')
    const state = run(start(), { type: 'APPLY_PRESET', preset: damped })
    expect(state.text).toBe('A*exp(-k*x)*cos(w*x)')
    expect(state.settings.k).toMatchObject({ value: 0.2, min: 0, max: 2 })
  })
})
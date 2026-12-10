import { describe, it, expect } from 'vitest'
import { MAX_TERMS, fourierReducer, initialState } from './fourierState.js'

const run = (state, ...actions) => actions.reduce(fourierReducer, state)

describe('fourierReducer', () => {
  it('changes the waveform, ignoring unknown ones', () => {
    expect(run(initialState, { type: 'SET_WAVEFORM', waveform: 'triangle' }).waveform).toBe('triangle')
    expect(run(initialState, { type: 'SET_WAVEFORM', waveform: 'nope' })).toBe(initialState)
  })
  it('keeps terms a whole number between 1 and 50', () => {
    expect(run(initialState, { type: 'SET_TERMS', value: 0 }).terms).toBe(1)
    expect(run(initialState, { type: 'SET_TERMS', value: 999 }).terms).toBe(50)
    expect(run(initialState, { type: 'SET_TERMS', value: 7.6 }).terms).toBe(8)
    expect(run(initialState, { type: 'SET_TERMS', value: NaN })).toBe(initialState)
  })
  it('clamps the amplitude', () => {
    expect(run(initialState, { type: 'SET_AMPLITUDE', value: 100 }).amplitude).toBe(3)
    expect(run(initialState, { type: 'SET_AMPLITUDE', value: -1 }).amplitude).toBe(0.1)
    expect(run(initialState, { type: 'SET_AMPLITUDE', value: 1.234 }).amplitude).toBe(1.23)
  })
  it('toggles the target and the harmonics', () => {
    expect(run(initialState, { type: 'TOGGLE_TARGET' }).showTarget).toBe(false)
    expect(run(initialState, { type: 'TOGGLE_HARMONICS' }).showHarmonics).toBe(true)
  })
  it('plays by adding one term per tick and stops at 50', () => {
    let state = run({ ...initialState, terms: 48 }, { type: 'PLAY' })
    expect(state.playing).toBe(true)
    state = run(state, { type: 'TICK' })
    expect(state).toMatchObject({ terms: 49, playing: true })
    state = run(state, { type: 'TICK' })
    expect(state).toMatchObject({ terms: MAX_TERMS, playing: false })
    expect(run(state, { type: 'TICK' })).toBe(state)
  })
  it('pressing play at 50 terms restarts from 1', () => {
    expect(run({ ...initialState, terms: 50 }, { type: 'PLAY' })).toMatchObject({ terms: 1, playing: true })
  })
  it('ignores ticks while paused, and moving the slider pauses', () => {
    expect(run(initialState, { type: 'TICK' })).toBe(initialState)
    expect(run(initialState, { type: 'PLAY' }, { type: 'SET_TERMS', value: 10 }).playing).toBe(false)
  })
  it('resets everything', () => {
    const changed = run(initialState, { type: 'SET_WAVEFORM', waveform: 'sawtooth' }, { type: 'SET_TERMS', value: 30 }, { type: 'TOGGLE_HARMONICS' })
    expect(run(changed, { type: 'RESET' })).toEqual(initialState)
  })
})
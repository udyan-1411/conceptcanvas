import { WAVEFORM_IDS } from '../../core/fourier/fourier.js'

export const MIN_TERMS = 1
export const MAX_TERMS = 50
export const MIN_AMPLITUDE = 0.1
export const MAX_AMPLITUDE = 3
export const STEP_MS = 220 // time between terms while playing

export const initialState = Object.freeze({
  waveform: 'square',
  terms: 5,
  amplitude: 1,
  showTarget: true,
  showHarmonics: false,
  playing: false,
})

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
const isNumber = (x) => typeof x === 'number' && Number.isFinite(x)

export function fourierReducer(state, action) {
  switch (action.type) {
    case 'SET_WAVEFORM':
      return WAVEFORM_IDS.includes(action.waveform) ? { ...state, waveform: action.waveform } : state
    case 'SET_TERMS':
      if (!isNumber(action.value)) return state
      return { ...state, terms: Math.round(clamp(action.value, MIN_TERMS, MAX_TERMS)), playing: false }
    case 'SET_AMPLITUDE':
      if (!isNumber(action.value)) return state
      return { ...state, amplitude: Math.round(clamp(action.value, MIN_AMPLITUDE, MAX_AMPLITUDE) * 100) / 100 }
    case 'TOGGLE_TARGET':
      return { ...state, showTarget: !state.showTarget }
    case 'TOGGLE_HARMONICS':
      return { ...state, showHarmonics: !state.showHarmonics }
    case 'PLAY':
      // Pressing play at the end starts again from one term.
      return { ...state, terms: state.terms >= MAX_TERMS ? MIN_TERMS : state.terms, playing: true }
    case 'PAUSE':
      return { ...state, playing: false }
    case 'TICK': {
      if (!state.playing) return state
      const terms = Math.min(MAX_TERMS, state.terms + 1)
      return { ...state, terms, playing: terms < MAX_TERMS }
    }
    case 'RESET':
      return { ...initialState }
    default:
      return state
  }
}
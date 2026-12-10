import { coefficient, harmonic, partialSum, targetValue } from '../../core/fourier/fourier.js'

// How each series is drawn. The legend reads the same table, so they always match.
export const SERIES_STYLE = {
  approximation: { color: '#2563eb', width: 3 },
  target: { color: '#14130f', width: 2, dash: [8, 6], opacity: 0.7 },
  harmonic: { color: '#d97706', width: 1.25, opacity: 0.6 },
}

/** Turns the Fourier state into the list of curves for the graph renderer (drawn in this order). */
export function buildFunctions({ waveform, terms, amplitude, showTarget, showHarmonics }) {
  const curves = []

  if (showHarmonics) {
    for (let n = 1; n <= terms; n++) {
      if (coefficient(waveform, n, amplitude) === 0) continue // even harmonics of square/triangle
      curves.push({ evaluate: (x) => harmonic(waveform, n, x, amplitude), ...SERIES_STYLE.harmonic })
    }
  }
  if (showTarget) {
    curves.push({ evaluate: (x) => targetValue(waveform, x, amplitude), ...SERIES_STYLE.target })
  }
  curves.push({ evaluate: (x) => partialSum(waveform, terms, x, amplitude), ...SERIES_STYLE.approximation })
  return curves
}
// Fourier series of three periodic waveforms. Pure maths, no React.
//
// All waveforms have period 2π, amplitude A, and are ODD functions, so only sine terms appear:
//   f(x) = b₁ sin(x) + b₂ sin(2x) + b₃ sin(3x) + ...
//   square   : A·sign(sin x)                   bₙ = 4A/(πn)               for odd n, else 0
//   sawtooth : A·x/π on (−π, π), repeated      bₙ = (−1)ⁿ⁺¹ · 2A/(πn)     for all n
//   triangle : (2A/π)·asin(sin x), peak A      bₙ = (−1)^((n−1)/2) · 8A/(π²n²)  for odd n, else 0

const TWO_PI = 2 * Math.PI

export const WAVEFORMS = {
  square: { id: 'square', label: 'Square', hasJumps: true },
  sawtooth: { id: 'sawtooth', label: 'Sawtooth', hasJumps: true },
  triangle: { id: 'triangle', label: 'Triangle', hasJumps: false },
}
export const WAVEFORM_IDS = Object.keys(WAVEFORMS)

/** Gibbs phenomenon: near a jump the partial sums overshoot by about 8.95% of the jump height. */
export const GIBBS_FRACTION = 0.0895

function assertWaveform(type) {
  if (!Object.hasOwn(WAVEFORMS, type)) throw new Error(`Unknown waveform "${type}"`)
}

// Wraps x into [−π, π).
function wrap(x) {
  return ((((x + Math.PI) % TWO_PI) + TWO_PI) % TWO_PI) - Math.PI
}

/** The exact periodic waveform. */
export function targetValue(type, x, amplitude = 1) {
  assertWaveform(type)
  if (type === 'square') return amplitude * Math.sign(Math.sin(x))
  if (type === 'sawtooth') return (amplitude * wrap(x)) / Math.PI
  return ((2 * amplitude) / Math.PI) * Math.asin(Math.sin(x))
}

/** The coefficient bₙ of sin(nx). */
export function coefficient(type, n, amplitude = 1) {
  assertWaveform(type)
  if (!Number.isInteger(n) || n < 1) throw new Error('n must be a whole number >= 1')
  const odd = n % 2 === 1
  if (type === 'square') return odd ? (4 * amplitude) / (Math.PI * n) : 0
  if (type === 'sawtooth') return ((odd ? 1 : -1) * 2 * amplitude) / (Math.PI * n)
  if (!odd) return 0
  return ((n % 4 === 1 ? 1 : -1) * 8 * amplitude) / (Math.PI * Math.PI * n * n)
}

/** One harmonic: bₙ sin(nx). */
export function harmonic(type, n, x, amplitude = 1) {
  return coefficient(type, n, amplitude) * Math.sin(n * x)
}

/** The partial sum S_N(x) = b₁ sin(x) + ... + b_N sin(Nx). */
export function partialSum(type, terms, x, amplitude = 1) {
  let sum = 0
  for (let n = 1; n <= terms; n++) sum += harmonic(type, n, x, amplitude)
  return sum
}

/** Sizes |bₙ| for n = 1..maxTerms, relative to the largest one (so the spectrum shape is independent of A). */
export function spectrum(type, maxTerms) {
  const sizes = Array.from({ length: maxTerms }, (_, i) => Math.abs(coefficient(type, i + 1, 1)))
  const largest = Math.max(...sizes)
  return sizes.map((size) => size / largest)
}

/** KaTeX source for the series, with the upper limit N filled in. */
export function formulaTex(type, terms) {
  assertWaveform(type)
  const N = terms
  if (type === 'square') {
    return `f(x)\\approx\\frac{4A}{\\pi}\\sum_{n\\,\\mathrm{odd}}^{${N}}\\frac{\\sin(nx)}{n}`
  }
  if (type === 'sawtooth') {
    return `f(x)\\approx\\frac{2A}{\\pi}\\sum_{n=1}^{${N}}\\frac{(-1)^{n+1}}{n}\\sin(nx)`
  }
  return `f(x)\\approx\\frac{8A}{\\pi^{2}}\\sum_{n\\,\\mathrm{odd}}^{${N}}\\frac{(-1)^{(n-1)/2}}{n^{2}}\\sin(nx)`
}
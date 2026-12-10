// Continuous-time convolution, computed numerically. Pure maths, no React.
//
//   y(t) = (x * h)(t) = ∫ x(τ) h(t − τ) dτ
//
// Method: flip h to get h(−τ), shift it by t to get h(t − τ), multiply by x(τ), then integrate
// (midpoint rule over a bounded window). All preset signals are zero for τ < 0, so the window
// [−1, 11] is enough for any t up to 10.

const WINDOW = { from: -1, to: 11, steps: 6000 }

/** ∫ x(τ) h(t − τ) dτ by the midpoint rule: exactly `steps` evaluations. */
export function convolveAt(x, h, t, { from, to, steps } = WINDOW) {
  const dTau = (to - from) / steps
  let sum = 0
  for (let i = 0; i < steps; i++) {
    const tau = from + (i + 0.5) * dTau
    sum += x(tau) * h(t - tau)
  }
  return sum * dTau
}

/** y(t) computed once on a grid, then linearly interpolated (constant beyond the ends). */
export function buildOutputTable(x, h, { tMin = -4, tMax = 10, dt = 0.05 } = {}) {
  const count = Math.round((tMax - tMin) / dt) + 1
  const values = Array.from({ length: count }, (_, i) => convolveAt(x, h, tMin + i * dt))
  return {
    values,
    evaluate(t) {
      const position = (t - tMin) / dt
      if (position <= 0) return values[0]
      if (position >= count - 1) return values[count - 1]
      const i = Math.floor(position)
      const f = position - i
      return values[i] * (1 - f) + values[i + 1] * f
    },
  }
}

const box = (a, b) => (tau) => (tau >= a && tau <= b ? 1 : 0)
const decay = (k) => (tau) => (tau >= 0 ? Math.exp(-k * tau) : 0)

/**
 * The preset pairs. `exact` is the known closed form of y(t); the app does not use it,
 * the tests compare the numerical result against it. `peak` just sizes the output graph.
 */
export const SIGNAL_PAIRS = [
  {
    id: 'pulses',
    label: 'Two rectangular pulses',
    signalsTex: 'x(\\tau)=\\mathbf{1}_{[0,1]}(\\tau),\\quad h(\\tau)=\\mathbf{1}_{[0,2]}(\\tau)',
    x: box(0, 1),
    h: box(0, 2),
    peak: 1,
    exact: (t) => Math.max(0, Math.min(1, t) - Math.max(0, t - 2)),
  },
  {
    id: 'pulse-exp',
    label: 'Pulse and decaying exponential',
    signalsTex: 'x(\\tau)=\\mathbf{1}_{[0,1]}(\\tau),\\quad h(\\tau)=e^{-\\tau}u(\\tau)',
    x: box(0, 1),
    h: decay(1),
    peak: 0.65,
    exact: (t) => (t < 0 ? 0 : t <= 1 ? 1 - Math.exp(-t) : (Math.E - 1) * Math.exp(-t)),
  },
  {
    id: 'exp-exp',
    label: 'Two decaying exponentials',
    signalsTex: 'x(\\tau)=e^{-\\tau}u(\\tau),\\quad h(\\tau)=e^{-2\\tau}u(\\tau)',
    x: decay(1),
    h: decay(2),
    peak: 0.26,
    exact: (t) => (t < 0 ? 0 : Math.exp(-t) - Math.exp(-2 * t)),
  },
]

export const INTEGRAL_TEX = 'y(t)=(x*h)(t)=\\int_{-\\infty}^{\\infty}x(\\tau)\\,h(t-\\tau)\\,d\\tau'
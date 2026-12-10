// The curves for the two graphs. Zero is turned into NaN ("no point") so only the part of
// each signal that is actually non-zero is drawn and shaded.

export const COLORS = { x: '#14130f', h: '#d97706', product: '#2563eb', marker: '#dc2626' }

const hideZero = (f) => (v) => {
  const y = f(v)
  return y === 0 ? NaN : y
}

/** Top graph, in τ: x(τ), the flipped and shifted h(t − τ), and their product (the shaded overlap). */
export function buildTopCurves(pair, t) {
  const shifted = (tau) => pair.h(t - tau)
  return [
    { evaluate: hideZero(pair.x), color: COLORS.x, width: 2, fill: true, fillOpacity: 0.1 },
    { evaluate: hideZero(shifted), color: COLORS.h, width: 2.5, fill: true, fillOpacity: 0.12 },
    { evaluate: hideZero((tau) => pair.x(tau) * shifted(tau)), color: COLORS.product, width: 2, fill: true, fillOpacity: 0.4 },
  ]
}

/** Bottom graph, in t: the output y(t) and a marker at the current t. */
export function buildBottomCurves(table, t, value) {
  return [
    { evaluate: (time) => table.evaluate(time), color: COLORS.product, width: 3 },
    { points: [[t, value]], color: COLORS.marker, radius: 7 },
  ]
}
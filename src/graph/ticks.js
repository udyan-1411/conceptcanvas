// Choosing "nice" grid lines and labels: 0, 0.5, 1, 1.5 ... rather than 0.37, 0.74 ...
// Pure maths, no drawing.

/**
 * Rounds a raw step to the nearest "nice" value of the form 1, 2 or 5 times a
 * power of ten.   niceStep(0.37) -> 0.5     niceStep(130) -> 100
 */
export function niceStep(rawStep) {
  if (!(rawStep > 0) || !Number.isFinite(rawStep)) return 1

  let base = 10 ** Math.floor(Math.log10(rawStep))
  let mantissa = rawStep / base
  // Guard against tiny floating-point errors in log10.
  if (mantissa >= 10) { base *= 10; mantissa /= 10 }
  if (mantissa < 1) { base /= 10; mantissa *= 10 }

  const nice = mantissa < 1.5 ? 1 : mantissa < 3.5 ? 2 : mantissa < 7.5 ? 5 : 10
  return nice * base
}

/** How many minor grid lines fit in one major step: 5 normally, 4 when the step starts with 2. */
export function minorDivisions(step) {
  const base = 10 ** Math.floor(Math.log10(step))
  const mantissa = Math.round(step / base)
  return mantissa === 2 ? 4 : 5
}

/**
 * All multiples of `step` inside [min, max].
 * We count with whole numbers (i * step) instead of repeatedly adding step,
 * because repeated addition accumulates rounding error (0.1 + 0.1 + 0.1 !== 0.3).
 */
export function multiplesInRange(min, max, step) {
  if (!(step > 0) || !Number.isFinite(min) || !Number.isFinite(max)) return []
  const first = Math.ceil(min / step - 1e-9)
  const last = Math.floor(max / step + 1e-9)
  if (last - first > 2000) return [] // safety net; should never happen
  const values = []
  for (let i = first; i <= last; i++) {
    values.push(Number((i * step).toPrecision(12))) // removes noise such as 0.30000000000000004
  }
  return values
}

/**
 * Grid lines for one axis.
 *   min, max      : visible world range
 *   pixelsPerUnit : the axis scale
 *   targetSpacingPx : roughly how far apart (in pixels) major lines should be
 * Returns { step, major: [...], minor: [...] }
 */
export function computeTicks(min, max, pixelsPerUnit, targetSpacingPx = 90) {
  const step = niceStep(targetSpacingPx / pixelsPerUnit)
  const major = multiplesInRange(min, max, step)
  const minorStep = step / minorDivisions(step)
  const majorSet = new Set(major)
  const minor = multiplesInRange(min, max, minorStep).filter((v) => !majorSet.has(v))
  return { step, major, minor }
}

/**
 * Text for a tick label. `step` decides how many decimals are needed.
 * Uses a proper minus sign (−) and scientific notation for very large/small numbers.
 */
export function formatTick(value, step) {
  if (value === 0) return '0'

  const abs = Math.abs(value)
  let text
  if (abs >= 1e6 || abs < 1e-4) {
    text = value.toExponential().replace('e+', 'e')
  } else {
    const decimals = Math.max(0, -Math.floor(Math.log10(step) + 1e-9))
    text = value.toFixed(Math.min(decimals, 10))
  }
  return text.replace('-', '\u2212')
}
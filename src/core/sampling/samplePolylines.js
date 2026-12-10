// Turns a function f(x) into lists of points ("polylines") ready to be drawn.
// Pure maths: no canvas, no React.
//
// The hard part is not evaluating f, it is deciding where NOT to draw a line:
//   * 1/x and tan(x) shoot off to infinity and come back on the other side
//   * sqrt(x) and log(x) do not exist for some x
//   * floor(x) and sign(x) jump
// Connecting every pair of neighbouring points would draw false vertical lines there.
//
// Strategy: sample once per pixel, and wherever two neighbouring samples are far
// apart vertically, repeatedly HALVE the gap (bisection):
//   - near a smooth steep curve the gap shrinks with each halving -> keep connecting
//   - near a jump or pole the gap never shrinks            -> break the line there

const MAX_DEPTH = 20 // how many times a gap may be halved
const EDGE_ITERATIONS = 30 // bisection steps used to locate where a function stops existing

/**
 * @param {(x:number)=>number} f      the function to plot (NaN/Infinity mean "no point")
 * @param {object} options
 * @param {number} options.xMin, options.xMax   visible world x-range
 * @param {number} options.scaleX     pixels per world unit along x
 * @param {number} options.scaleY     pixels per world unit along y
 * @param {number} options.yMin, options.yMax   visible world y-range (used to avoid wasted work off-screen)
 * @param {number} [options.tolerancePx=4]       vertical gap (in pixels) still treated as "connected"
 * @param {number} [options.maxEvaluations=20000] safety budget for refinement
 * @returns {Array<Array<[number, number]>>} polylines of world-coordinate points
 */
export function samplePolylines(f, options) {
  const { xMin, xMax, yMin, yMax, scaleX, scaleY, tolerancePx = 4, maxEvaluations = 20000 } = options

  // Anything further than one screen-height above or below the visible area is
  // "far off-screen". Two neighbouring points on the SAME far side cannot affect
  // what the student sees, so we never waste evaluations refining between them.
  // (Without this, approaching a pole like 1/x would need millions of evaluations.)
  const yBandHigh = yMax + (yMax - yMin)
  const yBandLow = yMin - (yMax - yMin)

  const polylines = []
  let current = null // the polyline currently being extended (null = no line in progress)
  let evaluations = 0

  // Wraps f: every non-real or infinite result becomes NaN ("no point here").
  function evaluate(x) {
    evaluations++
    const y = f(x)
    return Number.isFinite(y) ? y : NaN
  }

  function addPoint(x, y) {
    if (current === null) {
      current = []
      polylines.push(current)
    }
    current.push([x, y])
  }

  function breakLine() {
    current = null
  }

  // Between a point where f exists (xGood) and one where it does not (xBad),
  // find the edge of the domain by bisection. Returns the last point that exists.
  function findEdge(xGood, yGood, xBad) {
    let good = xGood
    let yAtGood = yGood
    let bad = xBad
    for (let i = 0; i < EDGE_ITERATIONS && evaluations < maxEvaluations; i++) {
      const mid = (good + bad) / 2
      const yMid = evaluate(mid)
      if (Number.isNaN(yMid)) {
        bad = mid
      } else {
        good = mid
        yAtGood = yMid
      }
    }
    return [good, yAtGood]
  }

  // Processes the stretch between sample a and sample b.
  // Invariant: when this is called, `current` ends with point a (or is null if a does not exist).
  // When it returns, `current` ends with point b (or is null if b does not exist).
  function connect(xa, ya, xb, yb, depth) {
    const aExists = !Number.isNaN(ya)
    const bExists = !Number.isNaN(yb)

    if (!aExists && !bExists) {
      breakLine()
      return
    }
    if (aExists && !bExists) {
      const [xe, ye] = findEdge(xa, ya, xb)
      if (xe !== xa) addPoint(xe, ye)
      breakLine()
      return
    }
    if (!aExists && bExists) {
      const [xe, ye] = findEdge(xb, yb, xa)
      breakLine()
      if (xe !== xb) addPoint(xe, ye)
      addPoint(xb, yb)
      return
    }

    // Both ends exist. If both are far off-screen on the same side, just connect them.
    if ((ya > yBandHigh && yb > yBandHigh) || (ya < yBandLow && yb < yBandLow)) {
      addPoint(xb, yb)
      return
    }

    // Otherwise: how far apart are they on screen?
    const gapPx = Math.abs(yb - ya) * scaleY

    if (gapPx <= tolerancePx) {
      addPoint(xb, yb)
    } else if (depth >= MAX_DEPTH) {
      // Halved 20 times and the gap is still big: a genuine jump. Leave a gap.
      breakLine()
      addPoint(xb, yb)
    } else if (evaluations >= maxEvaluations) {
      // Out of budget (e.g. wildly oscillating function): just connect.
      addPoint(xb, yb)
    } else {
      const xm = (xa + xb) / 2
      const ym = evaluate(xm)
      connect(xa, ya, xm, ym, depth + 1)
      connect(xm, ym, xb, yb, depth + 1)
    }
  }

  // One sample per pixel, starting one pixel before the visible area so lines
  // enter the canvas from the edge instead of starting just inside it.
  const pixel = 1 / scaleX
  const start = xMin - pixel
  const end = xMax + pixel
  const count = Math.max(1, Math.ceil((end - start) / pixel))

  let previousX = start
  let previousY = evaluate(previousX)
  if (!Number.isNaN(previousY)) addPoint(previousX, previousY)

  for (let i = 1; i <= count; i++) {
    const x = start + ((end - start) * i) / count
    const y = evaluate(x)
    connect(previousX, previousY, x, y, 0)
    previousX = x
    previousY = y
  }

  // A line with a single point cannot be drawn; drop such leftovers.
  return polylines.filter((line) => line.length >= 2)
}
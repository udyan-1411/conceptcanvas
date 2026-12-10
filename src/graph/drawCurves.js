import { samplePolylines } from '../core/sampling/samplePolylines.js'
import { paletteColor } from './theme.js'
import { visibleBounds, worldToScreenX, worldToScreenY } from './viewport.js'

// Points can be astronomically far off-screen (1/x near 0 gives 1e14 pixels).
// We clamp their screen position so the canvas never has to handle absurd numbers.
// This is invisible, because that part of the line is off-screen anyway.
const FAR = 1e5

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

// Dots with a white ring, e.g. a marker on a curve: { points: [[x, y]], color, radius? }
function drawPoints(ctx, size, view, fn) {
  ctx.globalAlpha = 1
  ctx.setLineDash([])
  for (const [x, y] of fn.points) {
    ctx.beginPath()
    ctx.arc(worldToScreenX(view, size, x), worldToScreenY(view, size, y), fn.radius ?? 6, 0, 2 * Math.PI)
    ctx.fillStyle = fn.color
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = '#ffffff'
    ctx.stroke()
  }
}

/**
 * Draws each function as one or more polylines. Each entry is either
 *   { evaluate: (x) => number, color?, visible?, width?, dash?, opacity?, fill?, fillOpacity? }
 * (fill shades the area between the curve and y = 0), or a set of marker dots (see drawPoints).
 */
export function drawCurves(ctx, size, view, functions, theme) {
  const bounds = visibleBounds(view, size)

  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  functions.forEach((fn, index) => {
    if (fn.visible === false) return
    if (fn.points) {
      drawPoints(ctx, size, view, fn)
      return
    }

    const color = fn.color ?? paletteColor(theme, index)
    const lines = samplePolylines(fn.evaluate, {
      xMin: bounds.xMin,
      xMax: bounds.xMax,
      yMin: bounds.yMin,
      yMax: bounds.yMax,
      scaleX: view.scaleX,
      scaleY: view.scaleY,
    }).map((line) =>
      line.map(([x, y]) => [
        worldToScreenX(view, size, x),
        clamp(worldToScreenY(view, size, y), -FAR, size.height + FAR),
      ]),
    )

    if (fn.fill) {
      const baseline = worldToScreenY(view, size, 0)
      ctx.beginPath()
      for (const line of lines) {
        ctx.moveTo(line[0][0], baseline)
        for (const [sx, sy] of line) ctx.lineTo(sx, sy)
        ctx.lineTo(line[line.length - 1][0], baseline)
        ctx.closePath()
      }
      ctx.globalAlpha = fn.fillOpacity ?? 0.2
      ctx.fillStyle = color
      ctx.fill()
    }

    ctx.beginPath()
    for (const line of lines) {
      line.forEach(([sx, sy], i) => {
        if (i === 0) ctx.moveTo(sx, sy)
        else ctx.lineTo(sx, sy)
      })
    }
    ctx.strokeStyle = color
    ctx.lineWidth = fn.width ?? theme.curveWidth
    ctx.globalAlpha = fn.opacity ?? 1
    ctx.setLineDash(fn.dash ?? [])
    ctx.stroke()
  })
}
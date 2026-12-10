import { samplePolylines } from '../core/sampling/samplePolylines.js'
import { paletteColor } from './theme.js'
import { visibleBounds, worldToScreenX, worldToScreenY } from './viewport.js'

// Points can be astronomically far off-screen (1/x near 0 gives 1e14 pixels).
// We clamp their screen position so the canvas never has to handle absurd numbers.
// This is invisible, because that part of the line is off-screen anyway.
const FAR = 1e5

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

/**
 * Draws each function as one or more polylines.
 * `functions` is a list of { evaluate: (x) => number, color?: string, visible?: boolean }.
 */
export function drawCurves(ctx, size, view, functions, theme) {
  const bounds = visibleBounds(view, size)


  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  functions.forEach((fn, index) => {
    if (fn.visible === false) return

    const polylines = samplePolylines(fn.evaluate, {
      xMin: bounds.xMin,
      xMax: bounds.xMax,
      yMin: bounds.yMin,
      yMax: bounds.yMax,
      scaleX: view.scaleX,
      scaleY: view.scaleY,
    })

    ctx.beginPath()
    for (const line of polylines) {
      line.forEach(([x, y], i) => {
        const sx = worldToScreenX(view, size, x)
        const sy = clamp(worldToScreenY(view, size, y), -FAR, size.height + FAR)
        if (i === 0) ctx.moveTo(sx, sy)
        else ctx.lineTo(sx, sy)
      })
    }
    ctx.strokeStyle = fn.color ?? paletteColor(theme, index)
    ctx.lineWidth = fn.width ?? theme.curveWidth
    ctx.globalAlpha = fn.opacity ?? 1
    ctx.setLineDash(fn.dash ?? [])
    ctx.stroke()
  })
}
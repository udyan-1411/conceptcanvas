import { drawCurves } from './drawCurves.js'
import { drawGrid } from './drawGrid.js'
import { lightTheme } from './theme.js'

/**
 * Draws one complete frame onto a 2D canvas context.
 *
 * This is a plain function: give it a context and some data and it draws.
 * It knows nothing about React, the mouse or the expression engine, so any
 * future simulation can reuse it.
 *
 *   ctx       : a CanvasRenderingContext2D (already scaled for the screen's pixel density)
 *   size      : { width, height } in CSS pixels
 *   view      : { centerX, centerY, scaleX, scaleY }  (see viewport.js)
 *   functions : [{ evaluate: (x) => number, color?, visible? }]
 */
export function renderGraph(ctx, size, view, functions = [], theme = lightTheme) {
  ctx.save()
  drawGrid(ctx, size, view, theme)

  // Clip so curves never paint outside the canvas.
  ctx.beginPath()
  ctx.rect(0, 0, size.width, size.height)
  ctx.clip()
  drawCurves(ctx, size, view, functions, theme)
  ctx.restore()
}
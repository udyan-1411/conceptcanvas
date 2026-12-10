import { computeTicks, formatTick } from './ticks.js'
import { visibleBounds, worldToScreenX, worldToScreenY } from './viewport.js'

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

// A 1-pixel line looks crisp only when it sits in the MIDDLE of a pixel,
// so we round to a whole pixel and add 0.5.
const crisp = (value) => Math.round(value) + 0.5

function strokeLines(ctx, lines, color, width) {
  ctx.beginPath()
  for (const [x1, y1, x2, y2] of lines) {
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
  }
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

/** Draws the background, grid lines, axes and numeric labels. */
export function drawGrid(ctx, size, view, theme) {
  const { width, height } = size
  const bounds = visibleBounds(view, size)
  const xTicks = computeTicks(bounds.xMin, bounds.xMax, view.scaleX)
  const yTicks = computeTicks(bounds.yMin, bounds.yMax, view.scaleY)

  // Background
  ctx.fillStyle = theme.background
  ctx.fillRect(0, 0, width, height)

  // Grid lines: minor first, then major on top.
  const vertical = (values) => values.map((x) => {
    const sx = crisp(worldToScreenX(view, size, x))
    return [sx, 0, sx, height]
  })
  const horizontal = (values) => values.map((y) => {
    const sy = crisp(worldToScreenY(view, size, y))
    return [0, sy, width, sy]
  })
  strokeLines(ctx, [...vertical(xTicks.minor), ...horizontal(yTicks.minor)], theme.gridMinor, 1)
  strokeLines(ctx, [...vertical(xTicks.major), ...horizontal(yTicks.major)], theme.gridMajor, 1)

  // Axes (the lines x = 0 and y = 0), only if they are on screen.
  const axisX = worldToScreenX(view, size, 0)
  const axisY = worldToScreenY(view, size, 0)
  const axisLines = []
  if (axisX >= 0 && axisX <= width) axisLines.push([crisp(axisX), 0, crisp(axisX), height])
  if (axisY >= 0 && axisY <= height) axisLines.push([0, crisp(axisY), width, crisp(axisY)])
  strokeLines(ctx, axisLines, theme.axis, 1.5)

  drawLabels(ctx, size, view, theme, xTicks, yTicks, axisX, axisY)
}

function drawLabels(ctx, size, view, theme, xTicks, yTicks, axisX, axisY) {
  const { width, height } = size

  ctx.font = theme.font
  ctx.fillStyle = theme.label
  ctx.strokeStyle = theme.labelHalo
  ctx.lineWidth = 4
  ctx.lineJoin = 'round'

  // Draws text with a background-coloured outline so it stays readable over curves and grid lines.
  const label = (text, x, y) => {
    ctx.strokeText(text, x, y)
    ctx.fillText(text, x, y)
  }

  // x-axis labels: just below the axis; if the axis is off-screen they stick to the nearest edge.
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  const xLabelY = clamp(axisY + 6, 6, height - 22)
  for (const x of xTicks.major) {
    if (x === 0 && axisX >= 0 && axisX <= width) continue // the origin gets one "0" below
    label(formatTick(x, xTicks.step), worldToScreenX(view, size, x), xLabelY)
  }

  // y-axis labels: left of the axis. If the axis is too close to the left edge they move to its right;
  // if the axis is off-screen they stick to the nearest edge.
  ctx.textBaseline = 'middle'
  let yLabelX
  if (axisX > width - 8) {
    yLabelX = width - 8
    ctx.textAlign = 'right'
  } else if (axisX < 40) {
    yLabelX = Math.max(axisX, 0) + 8
    ctx.textAlign = 'left'
  } else {
    yLabelX = axisX - 8
    ctx.textAlign = 'right'
  }
  for (const y of yTicks.major) {
    if (y === 0) continue
    label(formatTick(y, yTicks.step), yLabelX, worldToScreenY(view, size, y))
  }

  // A single "0" at the origin, if it is visible.
  if (axisX >= 0 && axisX <= width && axisY >= 0 && axisY <= height) {
    ctx.textAlign = 'right'
    ctx.textBaseline = 'top'
    label('0', axisX - 8, axisY + 6)
  }
}
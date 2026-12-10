// Coordinate maths for a 2D graph. No drawing and no React in this file.
//
// Two coordinate systems:
//   WORLD  : the maths coordinates (x, y) the student cares about. y points UP.
//   SCREEN : pixels on the canvas. (0, 0) is the top-left corner, y points DOWN.
//
// A "view" says which part of the world we are looking at:
//   { centerX, centerY, scaleX, scaleY }
//   centerX/centerY : the world point shown in the middle of the canvas
//   scaleX/scaleY   : pixels per world unit (bigger = zoomed in)
//
// A "size" is { width, height } of the canvas in CSS pixels.
//
// Views are never modified; every function returns a NEW view.
// (React detects changes by comparing objects, so we must not mutate them.)

export const MIN_SCALE = 1e-3
export const MAX_SCALE = 1e7

export const DEFAULT_VIEW = Object.freeze({ centerX: 0, centerY: 0, scaleX: 60, scaleY: 60 })

export function createView(overrides = {}) {
  return { ...DEFAULT_VIEW, ...overrides }
}

// ---- world <-> screen ------------------------------------------------------

export function worldToScreenX(view, size, x) {
  return size.width / 2 + (x - view.centerX) * view.scaleX
}

export function worldToScreenY(view, size, y) {
  // The minus sign flips the axis: world y goes up, screen y goes down.
  return size.height / 2 - (y - view.centerY) * view.scaleY
}

export function screenToWorldX(view, size, px) {
  return view.centerX + (px - size.width / 2) / view.scaleX
}

export function screenToWorldY(view, size, py) {
  return view.centerY - (py - size.height / 2) / view.scaleY
}

/** The rectangle of world coordinates currently visible. */
export function visibleBounds(view, size) {
  return {
    xMin: screenToWorldX(view, size, 0),
    xMax: screenToWorldX(view, size, size.width),
    yMin: screenToWorldY(view, size, size.height), // bottom edge of the canvas
    yMax: screenToWorldY(view, size, 0), // top edge of the canvas
  }
}

// ---- navigation ------------------------------------------------------------

function clampScale(scale) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale))
}

/** Drag the graph by (dxPx, dyPx) screen pixels, as if grabbing the paper. */
export function panView(view, dxPx, dyPx) {
  return {
    ...view,
    centerX: view.centerX - dxPx / view.scaleX,
    centerY: view.centerY + dyPx / view.scaleY,
  }
}

/**
 * Zoom by a factor (2 = twice as big) while keeping the world point under the
 * screen position (px, py) exactly where it is. That is what makes zooming
 * "toward the mouse" feel natural.
 */
export function zoomAt(view, size, px, py, factorX, factorY = factorX) {
  const worldX = screenToWorldX(view, size, px)
  const worldY = screenToWorldY(view, size, py)

  const scaleX = clampScale(view.scaleX * factorX)
  const scaleY = clampScale(view.scaleY * factorY)

  // Solve  px = width/2 + (worldX - newCenterX) * scaleX  for newCenterX
  // (and the same for y) so that worldX stays under px.
  return {
    centerX: worldX - (px - size.width / 2) / scaleX,
    centerY: worldY + (py - size.height / 2) / scaleY,
    scaleX,
    scaleY,
  }
}
import { describe, it, expect } from 'vitest'
import {
  createView, MAX_SCALE, MIN_SCALE, panView, screenToWorldX, screenToWorldY,
  visibleBounds, worldToScreenX, worldToScreenY, zoomAt,
} from './viewport.js'

const size = { width: 800, height: 600 }

describe('coordinate conversion', () => {
  const view = createView({ centerX: 2, centerY: -1, scaleX: 40, scaleY: 20 })

  it('puts the view centre in the middle of the canvas', () => {
    expect(worldToScreenX(view, size, 2)).toBe(400)
    expect(worldToScreenY(view, size, -1)).toBe(300)
  })
  it('flips y: larger world y is higher on screen (smaller pixel y)', () => {
    expect(worldToScreenY(view, size, 5)).toBeLessThan(worldToScreenY(view, size, 0))
  })
  it('scales: one world unit is scaleX / scaleY pixels', () => {
    expect(worldToScreenX(view, size, 3) - worldToScreenX(view, size, 2)).toBe(40)
    expect(worldToScreenY(view, size, 0) - worldToScreenY(view, size, 1)).toBe(20)
  })
  it('screen -> world is the exact inverse of world -> screen', () => {
    for (const [x, y] of [[0, 0], [3.7, -8.2], [-100, 55]]) {
      expect(screenToWorldX(view, size, worldToScreenX(view, size, x))).toBeCloseTo(x, 10)
      expect(screenToWorldY(view, size, worldToScreenY(view, size, y))).toBeCloseTo(y, 10)
    }
  })
  it('reports the visible world rectangle', () => {
    const b = visibleBounds(createView({ scaleX: 100, scaleY: 100 }), { width: 800, height: 600 })
    expect(b).toEqual({ xMin: -4, xMax: 4, yMin: -3, yMax: 3 })
  })
})

describe('panning', () => {
  it('dragging right moves the content right (the view centre moves left)', () => {
    const view = createView({ scaleX: 50, scaleY: 50 })
    const moved = panView(view, 100, 0)
    expect(moved.centerX).toBe(-2)
    expect(worldToScreenX(moved, size, 0)).toBe(worldToScreenX(view, size, 0) + 100)
  })
  it('dragging down moves the content down', () => {
    const view = createView({ scaleX: 50, scaleY: 50 })
    const moved = panView(view, 0, 100)
    expect(worldToScreenY(moved, size, 0)).toBe(worldToScreenY(view, size, 0) + 100)
  })
  it('does not modify the original view', () => {
    const view = createView()
    panView(view, 10, 10)
    expect(view.centerX).toBe(0)
  })
})

describe('zooming', () => {
  const view = createView({ centerX: 1, centerY: 2, scaleX: 50, scaleY: 50 })

  it('multiplies the scale by the factor', () => {
    expect(zoomAt(view, size, 400, 300, 2).scaleX).toBe(100)
  })
  it('keeps the world point under the pointer fixed', () => {
    const px = 123
    const py = 456
    const before = [screenToWorldX(view, size, px), screenToWorldY(view, size, py)]
    const zoomed = zoomAt(view, size, px, py, 1.7)
    expect(screenToWorldX(zoomed, size, px)).toBeCloseTo(before[0], 10)
    expect(screenToWorldY(zoomed, size, py)).toBeCloseTo(before[1], 10)
  })
  it('zooming at the centre keeps the centre', () => {
    const zoomed = zoomAt(view, size, 400, 300, 3)
    expect(zoomed.centerX).toBeCloseTo(1, 10)
    expect(zoomed.centerY).toBeCloseTo(2, 10)
  })
  it('zooming in then out by the same factor returns to the start', () => {
    const back = zoomAt(zoomAt(view, size, 200, 100, 2.5), size, 200, 100, 1 / 2.5)
    expect(back.scaleX).toBeCloseTo(view.scaleX, 10)
    expect(back.centerX).toBeCloseTo(view.centerX, 10)
    expect(back.centerY).toBeCloseTo(view.centerY, 10)
  })
  it('never zooms beyond the allowed limits', () => {
    expect(zoomAt(view, size, 0, 0, 1e30).scaleX).toBe(MAX_SCALE)
    expect(zoomAt(view, size, 0, 0, 1e-30).scaleX).toBe(MIN_SCALE)
  })
})
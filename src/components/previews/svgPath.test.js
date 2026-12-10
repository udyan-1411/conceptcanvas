import { describe, it, expect } from 'vitest'
import { areaPath, arrowPath, linePath, makeMap } from './svgPath.js'

describe('svgPath', () => {
  const map = makeMap({ xMin: 0, xMax: 10, yMin: 0, yMax: 5, width: 100, height: 50 })

  it('maps corners, flipping y', () => {
    expect([map.x(0), map.x(10)]).toEqual([0, 100])
    expect([map.y(0), map.y(5)]).toEqual([50, 0])
  })
  it('draws a line with steps + 1 points, starting with M', () => {
    const d = linePath((x) => x / 2, map, { from: 0, to: 10, steps: 10 })
    expect(d.startsWith('M0.0 50.0')).toBe(true)
    expect(d.match(/[ML]/g)).toHaveLength(11)
    expect(d.endsWith('L100.0 0.0')).toBe(true)
  })
  it('closes an area path', () => {
    expect(areaPath((x) => x / 2, map, { from: 0, to: 10, steps: 4 }).endsWith('Z')).toBe(true)
  })
  it('produces finite numbers for arrows', () => {
    expect(arrowPath(10, 10, 12, -5)).not.toMatch(/NaN|Infinity/)
  })
})
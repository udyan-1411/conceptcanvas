// Tiny helpers for drawing maths as SVG paths.

const fmt = (n) => n.toFixed(1)

/** Maps maths coordinates to SVG coordinates (SVG's y axis points down). */
export function makeMap({ xMin, xMax, yMin, yMax, width, height }) {
  return {
    x: (v) => ((v - xMin) / (xMax - xMin)) * width,
    y: (v) => height - ((v - yMin) / (yMax - yMin)) * height,
  }
}

/** An SVG path "M x y L x y ..." following y = fn(x) for x in [from, to]. */
export function linePath(fn, map, { from, to, steps = 120 }) {
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const x = from + ((to - from) * i) / steps
    d += `${i === 0 ? 'M' : 'L'}${fmt(map.x(x))} ${fmt(map.y(fn(x)))} `
  }
  return d.trim()
}

/** The same curve closed down to a baseline, for filled areas. */
export function areaPath(fn, map, { from, to, steps = 120, baseline = 0 }) {
  const line = linePath(fn, map, { from, to, steps })
  return `${line} L${fmt(map.x(to))} ${fmt(map.y(baseline))} L${fmt(map.x(from))} ${fmt(map.y(baseline))} Z`
}

/** An arrow from (x, y) by (dx, dy), all in SVG coordinates: a shaft and a two-stroke head. */
export function arrowPath(x, y, dx, dy, head = 4) {
  const tipX = x + dx
  const tipY = y + dy
  const angle = Math.atan2(dy, dx)
  const a1 = angle + Math.PI * 0.85
  const a2 = angle - Math.PI * 0.85
  return (
    `M${fmt(x)} ${fmt(y)}L${fmt(tipX)} ${fmt(tipY)}` +
    `M${fmt(tipX + head * Math.cos(a1))} ${fmt(tipY + head * Math.sin(a1))}` +
    `L${fmt(tipX)} ${fmt(tipY)}` +
    `L${fmt(tipX + head * Math.cos(a2))} ${fmt(tipY + head * Math.sin(a2))}`
  )
}
import { areaPath, arrowPath, linePath, makeMap } from './svgPath.js'

// Small mathematical illustrations, drawn from the actual formulas (no image files).
// Card previews share one 320 x 180 canvas. Colours come from the design tokens via
// Tailwind classes (stroke-accent, stroke-ink/30 ...).

const W = 320
const H = 180

function Frame({ label, className = '', children }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className={className}>
      {children}
    </svg>
  )
}

function Axes({ map }) {
  return (
    <g className="stroke-ink/30" strokeWidth="1">
      <line x1="0" x2={W} y1={map.y(0)} y2={map.y(0)} />
      <line x1={map.x(0)} x2={map.x(0)} y1="0" y2={H} />
    </g>
  )
}

export function FunctionPreview({ className }) {
  const map = makeMap({ xMin: -7, xMax: 7, yMin: -3.93, yMax: 3.93, width: W, height: H })
  const range = { from: -7, to: 7, steps: 140 }
  return (
    <Frame label="A sine wave with its amplitude marked" className={className}>
      <Axes map={map} />
      <g className="stroke-ink/25" strokeWidth="1" strokeDasharray="4 4">
        <line x1="0" x2={W} y1={map.y(2)} y2={map.y(2)} />
        <line x1="0" x2={W} y1={map.y(-2)} y2={map.y(-2)} />
      </g>
      <path d={linePath((x) => Math.sin(1.8 * x), map, range)} className="fill-none stroke-ink/20" strokeWidth="1.5" />
      <path d={linePath((x) => 2 * Math.sin(0.9 * x + 0.4), map, range)} className="fill-none stroke-accent" strokeWidth="2.5" strokeLinecap="round" />
    </Frame>
  )
}

export function FourierPreview({ className }) {
  const map = makeMap({ xMin: -4.4, xMax: 4.4, yMin: -2.47, yMax: 2.47, width: W, height: H })
  const range = { from: -4.4, to: 4.4, steps: 320 }
  const partialSum = (x) => (4 / Math.PI) * [1, 3, 5, 7].reduce((sum, k) => sum + Math.sin(k * x) / k, 0)
  return (
    <Frame label="A square wave approximated by four sine harmonics" className={className}>
      <Axes map={map} />
      <path d={linePath((x) => Math.sign(Math.sin(x)), map, range)} className="fill-none stroke-ink/30" strokeWidth="1.5" strokeDasharray="4 3" />
      <path d={linePath((x) => (4 / Math.PI) * Math.sin(x), map, range)} className="fill-none stroke-ink/15" strokeWidth="1.25" />
      <path d={linePath((x) => (4 / (3 * Math.PI)) * Math.sin(3 * x), map, range)} className="fill-none stroke-ink/15" strokeWidth="1.25" />
      <path d={linePath(partialSum, map, range)} className="fill-none stroke-accent" strokeWidth="2.5" strokeLinejoin="round" />
    </Frame>
  )
}

export function ConvolutionPreview({ className }) {
  const map = makeMap({ xMin: -4, xMax: 4, yMin: -0.25, yMax: 1.45, width: W, height: H })
  const range = { from: -4, to: 4, steps: 320 }
  const box = (x) => (Math.abs(x) <= 1 ? 1 : 0)
  const bump = (x) => Math.exp(-((x - 0.8) ** 2) / 0.5)
  return (
    <Frame label="A box function and a sliding bump, with their overlap shaded" className={className}>
      <Axes map={map} />
      <path d={areaPath((x) => Math.min(box(x), bump(x)), map, { ...range, baseline: 0 })} className="fill-accent/20 stroke-none" />
      <path d={linePath(box, map, range)} className="fill-none stroke-ink/45" strokeWidth="1.75" />
      <path d={linePath(bump, map, range)} className="fill-none stroke-accent" strokeWidth="2.5" />
    </Frame>
  )
}

export function VectorFieldPreview({ className }) {
  // A spiral: rotation around the centre plus a slight inward pull.
  const field = (u, v) => [-v - 0.25 * u, u - 0.25 * v]
  const arrows = []
  for (let col = 0; col < 11; col++) {
    for (let row = 0; row < 6; row++) {
      const px = 20 + col * 28
      const py = 20 + row * 28
      const [fx, fy] = field((px - W / 2) / 50, (H / 2 - py) / 50)
      const magnitude = Math.hypot(fx, fy)
      if (magnitude < 0.05) continue
      const length = Math.min(22, 6 + 5 * magnitude)
      // SVG's y axis points down, so the vertical component flips sign.
      arrows.push(arrowPath(px - ((fx / magnitude) * length) / 2, py + ((fy / magnitude) * length) / 2, (fx / magnitude) * length, (-fy / magnitude) * length))
    }
  }
  return (
    <Frame label="Arrows of a spiralling vector field" className={className}>
      <path d={arrows.join('')} className="fill-none stroke-accent" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  )
}

// ---- Large illustration for the homepage ------------------------------------

const HERO_W = 560
const HERO_H = 360
const PERIOD = 140 // keep in sync with @keyframes cc-drift in index.css
const identity = { x: (v) => v, y: (v) => v }

export function HeroIllustration({ className }) {
  const wave = (phase) => (x) => 180 - 80 * Math.sin((2 * Math.PI * (x + phase)) / PERIOD)
  const sliders = [
    { label: 'A', fill: 0.7 },
    { label: 'ω', fill: 0.4 },
    { label: 'φ', fill: 0.55 },
  ]
  return (
    <svg viewBox={`0 0 ${HERO_W} ${HERO_H}`} role="img" aria-label="A sine wave that can be reshaped with sliders for amplitude, frequency and phase" className={className}>
      <defs>
        <clipPath id="cc-hero-plot">
          <rect width={HERO_W} height={HERO_H} />
        </clipPath>
      </defs>
      <rect width={HERO_W} height={HERO_H} className="fill-white" />
      <g className="stroke-rule" strokeWidth="1">
        {Array.from({ length: 15 }, (_, i) => <line key={`v${i}`} x1={i * 40} x2={i * 40} y1="0" y2={HERO_H} />)}
        {Array.from({ length: 10 }, (_, j) => <line key={`h${j}`} x1="0" x2={HERO_W} y1={j * 40} y2={j * 40} />)}
      </g>
      <g className="stroke-ink/40" strokeWidth="1.25">
        <line x1="0" x2={HERO_W} y1="180" y2="180" />
        <line x1="80" x2="80" y1="0" y2={HERO_H} />
      </g>
      <g className="stroke-ink/30" strokeWidth="1" strokeDasharray="5 5">
        <line x1="0" x2={HERO_W} y1="100" y2="100" />
        <line x1="0" x2={HERO_W} y1="260" y2="260" />
      </g>
      <g clipPath="url(#cc-hero-plot)">
        <path d={linePath(wave(60), identity, { from: 0, to: HERO_W, steps: 112 })} className="fill-none stroke-ink/20" strokeWidth="2" />
        <g className="cc-drift">
          <path d={linePath(wave(0), identity, { from: 0, to: HERO_W + PERIOD, steps: 140 })} className="fill-none stroke-accent" strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>
      <text x="28" y="46" className="fill-ink font-display" fontSize="24" fontStyle="italic">
        y = A sin(ωx + φ)
      </text>
      <rect x="24" y="262" width="240" height="78" className="fill-paper stroke-rule" />
      {sliders.map(({ label, fill }, i) => {
        const y = 284 + i * 22
        const x0 = 62
        const x1 = 248
        const knob = x0 + (x1 - x0) * fill
        return (
          <g key={label}>
            <text x="40" y={y + 5} className="fill-ink font-display" fontSize="15" fontStyle="italic">{label}</text>
            <line x1={x0} x2={x1} y1={y} y2={y} className="stroke-rule" strokeWidth="3" strokeLinecap="round" />
            <line x1={x0} x2={knob} y1={y} y2={y} className="stroke-accent" strokeWidth="3" strokeLinecap="round" />
            <circle cx={knob} cy={y} r="6" className="fill-white stroke-accent" strokeWidth="2" />
          </g>
        )
      })}
    </svg>
  )
}
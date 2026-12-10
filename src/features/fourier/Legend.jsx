import { SERIES_STYLE } from './buildFunctions.js'

function Swatch({ style }) {
  return (
    <svg width="30" height="8" aria-hidden="true">
      <line
        x1="0" x2="30" y1="4" y2="4"
        stroke={style.color} strokeWidth={style.width} strokeOpacity={style.opacity ?? 1}
        strokeDasharray={style.dash ? style.dash.join(' ') : undefined}
      />
    </svg>
  )
}

export default function Legend({ terms, showTarget, showHarmonics }) {
  const items = [
    { key: 'approximation', label: `Approximation (N = ${terms})` },
    showTarget && { key: 'target', label: 'Target waveform' },
    showHarmonics && { key: 'harmonic', label: 'Individual harmonics' },
  ].filter(Boolean)

  return (
    <ul className="absolute top-3 left-3 space-y-1.5 border border-rule bg-white/90 px-3 py-2 text-xs" aria-label="Legend">
      {items.map(({ key, label }) => (
        <li key={key} className="flex items-center gap-2.5">
          <Swatch style={SERIES_STYLE[key]} />
          {label}
        </li>
      ))}
    </ul>
  )
}
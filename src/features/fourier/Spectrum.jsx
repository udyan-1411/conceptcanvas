import { useMemo } from 'react'
import { spectrum } from '../../core/fourier/fourier.js'
import { MAX_TERMS } from './fourierState.js'

const MARKS = [1, 10, 20, 30, 40, 50]

/** A bar for every harmonic 1..50. Blue bars are the ones currently included. */
export default function Spectrum({ waveform, terms }) {
  const bars = useMemo(() => spectrum(waveform, MAX_TERMS), [waveform])
  return (
    <div className="shrink-0 border-t border-rule bg-white px-5 pt-3 pb-2">
      <div className="flex items-baseline justify-between text-xs text-muted">
        <span className="tracking-widest uppercase">Harmonic spectrum</span>
        <span>Bar height = size of each harmonic</span>
      </div>
      <div className="mt-2 flex h-12 items-end gap-px border-b border-rule md:h-16" role="img" aria-label="Bar chart of harmonic sizes">
        {bars.map((size, i) => (
          <div
            key={i}
            style={{ height: `${size * 100}%` }}
            className={`flex-1 ${i < terms ? 'bg-accent' : 'bg-rule'}`}
          />
        ))}
      </div>
      <div className="relative mt-1 h-4 text-[11px] text-muted tabular-nums">
        {MARKS.map((n) => (
          <span key={n} className="absolute -translate-x-1/2" style={{ left: `${((n - 0.5) / MAX_TERMS) * 100}%` }}>{n}</span>
        ))}
      </div>
    </div>
  )
}
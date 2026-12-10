import { useMemo, useState } from 'react'
import NumberField from '../../components/NumberField.jsx'
import Tex from '../../components/Tex.jsx'
import {
  INTEGRAL_TEX, SIGNAL_PAIRS, buildOutputTable, convolveAt,
} from '../../core/convolution/convolution.js'
import { GraphCanvas, lightTheme } from '../../graph/index.js'
import { COLORS, buildBottomCurves, buildTopCurves } from './buildCurves.js'

const T_MIN = -2
const T_MAX = 6
const DEFAULT_T = 1
const label = 'text-xs font-medium tracking-wide text-neutral-500 uppercase'

const STEPS = [
  ['Flip', 'Mirror h(τ) to get h(−τ).'],
  ['Shift', 'Slide it by t to get h(t − τ).'],
  ['Multiply', 'Multiply by x(τ) at every τ. The shaded product is non-zero only where the two overlap.'],
  ['Integrate', 'The area of the shaded region is the single number y(t). Move t and the red dot traces out the whole output.'],
]

// One graph with its own pan/zoom view and a small legend. Remounted (via `key`) to reset the view.
function Pane({ title, legend, functions, startView }) {
  const [view, setView] = useState(startView)
  return (
    <section className="relative min-h-0 flex-1 border-b border-rule last:border-b-0">
      <GraphCanvas className="absolute inset-0" view={view} onViewChange={setView} functions={functions} theme={lightTheme} />
      <div className="absolute top-3 left-3 border border-rule bg-white/90 px-3 py-2 text-xs">
        <p className="font-medium">{title}</p>
        <ul className="mt-1.5 space-y-1">
          {legend.map(({ text, color, dot }) => (
            <li key={text} className="flex items-center gap-2">
              <span className={dot ? 'size-2.5 rounded-full' : 'h-0.5 w-5'} style={{ background: color }} />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function ConvolutionVisualizer() {
  const [pairId, setPairId] = useState(SIGNAL_PAIRS[0].id)
  const [t, setT] = useState(DEFAULT_T)
  const [resetKey, setResetKey] = useState(0)

  const pair = SIGNAL_PAIRS.find((p) => p.id === pairId)
  const table = useMemo(() => buildOutputTable(pair.x, pair.h), [pair])
  const value = useMemo(() => convolveAt(pair.x, pair.h, t), [pair, t])
  const topCurves = useMemo(() => buildTopCurves(pair, t), [pair, t])
  const bottomCurves = useMemo(() => buildBottomCurves(table, t, value), [table, t, value])

  const setTime = (v) => {
    if (Number.isFinite(v)) setT(Math.min(T_MAX, Math.max(T_MIN, v)))
  }
  const reset = () => {
    setPairId(SIGNAL_PAIRS[0].id)
    setT(DEFAULT_T)
    setResetKey((k) => k + 1)
  }

  const paneKey = `${pair.id}-${resetKey}`
  const topView = { centerX: 2, centerY: 0.5, scaleX: 80, scaleY: 110 }
  const bottomView = { centerX: 2, centerY: pair.peak / 2, scaleX: 80, scaleY: 170 / pair.peak }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white text-neutral-900 md:flex-row">
      <aside className="order-2 flex max-h-[45dvh] flex-col gap-7 overflow-y-auto border-t border-neutral-200 p-5 md:order-1 md:max-h-none md:w-[22rem] md:shrink-0 md:border-t-0 md:border-r">
        <h1 className="font-display text-2xl tracking-tight">Convolution</h1>

        <section>
          <h2 className={label}>Signals</h2>
          <div className="mt-2 flex flex-col border border-neutral-300">
            {SIGNAL_PAIRS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === pairId}
                onClick={() => setPairId(p.id)}
                className={`border-b border-neutral-300 px-3 py-2 text-left text-sm last:border-b-0 ${p.id === pairId ? 'bg-ink text-paper' : 'hover:bg-neutral-100'}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between">
            <label htmlFor="shift" className={label}>Time shift (t)</label>
            <NumberField value={t} onCommit={setTime} label="Time shift t" className="w-20" />
          </div>
          <input
            id="shift" type="range" min={T_MIN} max={T_MAX} step="0.05" value={t}
            onChange={(e) => setTime(Number(e.target.value))}
            className="mt-2 w-full accent-blue-600"
          />
          <button type="button" onClick={reset} className="mt-4 border border-neutral-300 px-4 py-2 text-sm hover:border-neutral-500">
            Reset
          </button>
        </section>

        <section>
          <h2 className={label}>Integral</h2>
          <Tex tex={INTEGRAL_TEX} display className="overflow-x-auto text-base" />
          <Tex tex={pair.signalsTex} className="overflow-x-auto text-sm" />
          <p className="mt-3 text-xs text-muted">Value at the current shift:</p>
          <Tex tex={`y(${t.toFixed(2)})\\approx ${value.toFixed(3)}`} display className="font-medium" />
        </section>

        <section>
          <h2 className={label}>How it works</h2>
          <ol className="mt-3 space-y-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="text-sm leading-relaxed text-muted">
                <span className="font-display text-base text-ink">{i + 1}. {title}.</span> {text}
              </li>
            ))}
          </ol>
        </section>
      </aside>

      <main className="order-1 flex min-h-0 flex-1 flex-col md:order-2">
        <Pane
          key={`top-${paneKey}`}
          title="Signals in τ"
          legend={[
            { text: 'x(τ)', color: COLORS.x },
            { text: 'h(t − τ), flipped and shifted', color: COLORS.h },
            { text: 'Product x(τ)·h(t − τ)', color: COLORS.product },
          ]}
          functions={topCurves}
          startView={topView}
        />
        <Pane
          key={`bottom-${paneKey}`}
          title="Output y(t)"
          legend={[
            { text: 'y(t) = (x * h)(t)', color: COLORS.product },
            { text: `Current t = ${t.toFixed(2)}`, color: COLORS.marker, dot: true },
          ]}
          functions={bottomCurves}
          startView={bottomView}
        />
      </main>
    </div>
  )
}
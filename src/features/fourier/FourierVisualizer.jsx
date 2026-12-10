import { useState } from 'react'
import Tex from '../../components/Tex.jsx'
import { formulaTex } from '../../core/fourier/fourier.js'
import { GraphCanvas, createView, lightTheme, zoomAt } from '../../graph/index.js'
import ViewControls from '../function-explorer/ViewControls.jsx'
import Explanation from './Explanation.jsx'
import FourierControls from './FourierControls.jsx'
import Legend from './Legend.jsx'
import Spectrum from './Spectrum.jsx'
import { useFourier } from './useFourier.js'

const START_VIEW = { scaleX: 70, scaleY: 120 }

export default function FourierVisualizer() {
  const { state, dispatch, functions } = useFourier()
  const [view, setView] = useState(() => createView(START_VIEW))
  const zoomBy = (factor) => setView((v) => zoomAt(v, { width: 1, height: 1 }, 0.5, 0.5, factor))

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white text-neutral-900 md:flex-row">
      <aside className="order-2 flex max-h-[45dvh] flex-col gap-7 overflow-y-auto border-t border-neutral-200 p-5 md:order-1 md:max-h-none md:w-[22rem] md:shrink-0 md:border-t-0 md:border-r">
        <h1 className="font-display text-2xl tracking-tight">Fourier series</h1>
        <FourierControls state={state} dispatch={dispatch} />
        <section>
          <h2 className="text-xs font-medium tracking-wide text-neutral-500 uppercase">Series</h2>
          <Tex tex={formulaTex(state.waveform, state.terms)} display className="overflow-x-auto text-base" />
        </section>
        <Explanation waveform={state.waveform} />
      </aside>

      <main className="order-1 flex min-h-0 flex-1 flex-col md:order-2">
        <div className="relative min-h-0 flex-1">
          <GraphCanvas className="absolute inset-0" view={view} onViewChange={setView} functions={functions} theme={lightTheme} />
          <Legend terms={state.terms} showTarget={state.showTarget} showHarmonics={state.showHarmonics} />
          <ViewControls
            onZoomIn={() => zoomBy(1.5)}
            onZoomOut={() => zoomBy(1 / 1.5)}
            onReset={() => setView(createView(START_VIEW))}
          />
        </div>
        <Spectrum waveform={state.waveform} terms={state.terms} />
      </main>
    </div>
  )
}
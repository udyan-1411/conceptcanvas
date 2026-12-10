import { useState } from 'react'
import { createView, DEFAULT_VIEW, GraphCanvas, lightTheme, zoomAt } from '../../graph/index.js'
import EquationInput from './EquationInput.jsx'
import ParameterPanel from './ParameterPanel.jsx'
import PresetList from './PresetList.jsx'
import ViewControls from './ViewControls.jsx'
import { PRESETS } from './presets.js'
import { useFunctionExplorer } from './useFunctionExplorer.js'

export default function FunctionExplorer() {
  const { state, dispatch, functions } = useFunctionExplorer(PRESETS[0])
  const [view, setView] = useState(createView())

  // Zooming about the centre: with a 1x1 "canvas", the centre is (0.5, 0.5).
  const zoomBy = (factor) => setView((v) => zoomAt(v, { width: 1, height: 1 }, 0.5, 0.5, factor))

  return (
    <div className="flex h-dvh flex-col bg-white text-neutral-900 md:flex-row">
      <aside className="order-2 flex max-h-[50dvh] flex-col gap-7 overflow-y-auto border-t border-neutral-200 p-5 md:order-1 md:max-h-none md:w-[22rem] md:shrink-0 md:border-t-0 md:border-r">
        <header>
          <p className="text-xs tracking-widest text-neutral-400 uppercase">ConceptCanvas</p>
          <h1 className="text-lg font-semibold tracking-tight">Function explorer</h1>
        </header>

        <EquationInput
          text={state.text}
          expression={state.expression}
          error={state.error}
          onTextChange={(text) => dispatch({ type: 'SET_TEXT', text })}
        />

        <ParameterPanel
          names={state.expression ? state.expression.parameters : []}
          settings={state.settings}
          onValueChange={(name, value) => dispatch({ type: 'SET_VALUE', name, value })}
          onRangeChange={(name, changes) => dispatch({ type: 'SET_RANGE', name, changes })}
          onReset={() => dispatch({ type: 'RESET_PARAMETERS' })}
        />

        <PresetList
          presets={PRESETS}
          activeText={state.text}
          onSelect={(preset) => dispatch({ type: 'APPLY_PRESET', preset })}
        />
      </aside>

      <main className="relative order-1 min-h-0 flex-1 md:order-2">
        <GraphCanvas
          className="absolute inset-0"
          view={view}
          onViewChange={setView}
          functions={functions}
          theme={lightTheme}
        />
        <ViewControls
          onZoomIn={() => zoomBy(1.5)}
          onZoomOut={() => zoomBy(1 / 1.5)}
          onReset={() => setView({ ...DEFAULT_VIEW })}
        />
      </main>
    </div>
  )
}
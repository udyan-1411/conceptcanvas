import { useMemo, useState } from 'react'
import { defaultParameterValues, makeEvaluator, parseExpression } from '../core/expression/index.js'
import { createView, DEFAULT_VIEW, GraphCanvas, lightTheme, zoomAt } from '../graph/index.js'

// TEMPORARY page for testing the renderer. In Milestone 3 it is replaced by the real explorer.
const EXAMPLES = ['sin(x)\ncos(x)', 'tan(x)', '1/x', 'floor(x)', 'sqrt(x)\nlog(x)', 'sin(1/x)', 'sin(40x)/x', 'x^3 - 2x + 1', '1000x']

export default function GraphTestBench() {
  const [text, setText] = useState('sin(x)\ncos(x)\nx^2 / 4')
  const [view, setView] = useState(createView())

  // Parse each non-empty line. useMemo re-runs this only when `text` changes.
  const { functions, errors } = useMemo(() => {
    const functions = []
    const errors = []
    text.split('\n').forEach((line, index) => {
      if (line.trim() === '') return
      const result = parseExpression(line)
      if (!result.ok) {
        errors.push(`Line ${index + 1}: ${result.error.message}`)
        return
      }
      const { expression } = result
      // Milestone 3 adds sliders; for now every parameter is 1.
      const evaluate = makeEvaluator(expression, defaultParameterValues(expression.parameters))
      functions.push({ evaluate })
    })
    return { functions, errors }
  }, [text])

  const zoomBy = (factor) => setView((v) => zoomAt(v, { width: 1, height: 1 }, 0.5, 0.5, factor))
  const readout = `centre (${view.centerX.toPrecision(4)}, ${view.centerY.toPrecision(4)}), ${view.scaleX.toPrecision(4)} px per unit`

  return (
    <main className="flex h-screen flex-col bg-white text-neutral-900 md:flex-row">
      <section className="flex flex-col gap-3 border-b border-neutral-200 p-5 md:w-80 md:border-r md:border-b-0">
        <h1 className="text-lg font-semibold tracking-tight">Renderer test bench</h1>
        <label className="text-sm text-neutral-500" htmlFor="expressions">One expression per line</label>
        <textarea
          id="expressions"
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          rows={5}
          className="rounded border border-neutral-300 p-2 font-mono text-sm outline-none focus:border-neutral-500"
        />
        {errors.map((message) => (
          <p key={message} className="text-sm text-red-600">{message}</p>
        ))}
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              onClick={() => setText(example)}
              className="rounded border border-neutral-300 px-2 py-1 font-mono text-xs hover:bg-neutral-100"
            >
              {example.replace('\n', ' ; ')}
            </button>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-2 text-sm">
          <button onClick={() => zoomBy(1.5)} className="rounded border border-neutral-300 px-3 py-1 hover:bg-neutral-100">+</button>
          <button onClick={() => zoomBy(1 / 1.5)} className="rounded border border-neutral-300 px-3 py-1 hover:bg-neutral-100">−</button>
          <button onClick={() => setView({ ...DEFAULT_VIEW })} className="rounded border border-neutral-300 px-3 py-1 hover:bg-neutral-100">Reset view</button>
        </div>
        <p className="text-xs text-neutral-400">{readout}</p>
      </section>

      <GraphCanvas className="min-h-0 flex-1" view={view} onViewChange={setView} functions={functions} theme={lightTheme} />
    </main>
  )
}
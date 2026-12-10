import { useMemo, useReducer } from 'react'
import { makeEvaluator } from '../../core/expression/index.js'
import { settingsToValues } from '../../core/parameters/parameterSettings.js'
import { emptyState, explorerReducer } from './explorerState.js'

/** Connects the pure explorer state to React and builds the function list for the graph. */
export function useFunctionExplorer(initialPreset) {
  const [state, dispatch] = useReducer(explorerReducer, initialPreset, (preset) =>
    explorerReducer(emptyState, { type: 'APPLY_PRESET', preset }),
  )

  const values = useMemo(() => settingsToValues(state.settings), [state.settings])

  // Rebuilt when a slider moves (cheap: no parsing or compiling happens here).
  const functions = useMemo(
    () => (state.expression ? [{ evaluate: makeEvaluator(state.expression, values) }] : []),
    [state.expression, values],
  )

  return { state, dispatch, functions }
}
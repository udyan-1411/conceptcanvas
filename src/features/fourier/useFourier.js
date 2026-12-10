import { useEffect, useMemo, useReducer } from 'react'
import { buildFunctions } from './buildFunctions.js'
import { STEP_MS, fourierReducer, initialState } from './fourierState.js'

export function useFourier() {
  const [state, dispatch] = useReducer(fourierReducer, initialState)

  // While playing, add one term every STEP_MS. The reducer stops playback at 50 terms.
  useEffect(() => {
    if (!state.playing) return undefined
    const id = setInterval(() => dispatch({ type: 'TICK' }), STEP_MS)
    return () => clearInterval(id)
  }, [state.playing])

  const { waveform, terms, amplitude, showTarget, showHarmonics } = state
  const functions = useMemo(
    () => buildFunctions({ waveform, terms, amplitude, showTarget, showHarmonics }),
    [waveform, terms, amplitude, showTarget, showHarmonics],
  )
  return { state, dispatch, functions }
}
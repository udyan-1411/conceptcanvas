// The explorer's whole state and the only ways to change it. Pure, no React.
//
//   text       : what is in the input box (always the latest keystrokes)
//   expression : the last VALID parsed expression, or null. The graph and sliders use this,
//                so a half-typed "sin(" never makes them disappear.
//   error      : the problem with the current text, or null
//   settings   : slider settings keyed by parameter name
//
// The expression is compiled only in SET_TEXT / APPLY_PRESET. Moving a slider
// (SET_VALUE) leaves `expression` untouched, so nothing is recompiled.

import { parseExpression } from '../../core/expression/index.js'
import {
  buildSettings, reconcileSettings, resetAll, setRange, setValue,
} from '../../core/parameters/parameterSettings.js'

export const emptyState = { text: '', expression: null, error: null, settings: {} }

function withSetting(state, name, update) {
  if (!Object.hasOwn(state.settings, name)) return state
  return { ...state, settings: { ...state.settings, [name]: update(state.settings[name]) } }
}

export function explorerReducer(state, action) {
  switch (action.type) {
    case 'SET_TEXT': {
      const { text } = action
      if (text.trim() === '') return { ...state, text, expression: null, error: null }

      const result = parseExpression(text)
      if (!result.ok) return { ...state, text, error: result.error }

      return {
        text,
        expression: result.expression,
        error: null,
        settings: reconcileSettings(state.settings, result.expression.parameters),
      }
    }

    case 'APPLY_PRESET': {
      const { preset } = action
      const result = parseExpression(preset.expression)
      if (!result.ok) return state
      return {
        text: preset.expression,
        expression: result.expression,
        error: null,
        settings: buildSettings(result.expression.parameters, preset.parameters),
      }
    }

    case 'SET_VALUE':
      return withSetting(state, action.name, (s) => setValue(s, action.value))

    case 'SET_RANGE':
      return withSetting(state, action.name, (s) => setRange(s, action.changes))

    case 'RESET_PARAMETERS':
      return { ...state, settings: resetAll(state.settings) }

    default:
      return state
  }
}
/**
 * Creates a plain function f(x) from a parsed expression and parameter values.
 *
 *   const f = makeEvaluator(expression, { A: 2, w: 3, p: 0 })
 *   f(1.5)  // a number
 *
 * f always returns a number. If the result is not a real number
 * (for example sqrt(-1) or log(-1)), it returns NaN: "no point here".
 */
export function makeEvaluator(expression, parameterValues = {}) {
  const { compiled, parameters, variable } = expression

  // A Map is used as the scope so user-chosen names can never clash with
  // JavaScript's built-in object properties.
  const scope = new Map()
  for (const name of parameters) {
    const value = Object.hasOwn(parameterValues, name) ? parameterValues[name] : undefined
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new Error(`Missing or invalid value for parameter "${name}"`)
    }
    scope.set(name, value)
  }

  return function f(x) {
    scope.set(variable, x)
    try {
      const result = compiled.evaluate(scope)
      return typeof result === 'number' ? result : NaN
    } catch {
      return NaN
    }
  }
}
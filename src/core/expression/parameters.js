/**
 * Starting value for every detected parameter: 1.
 * Used for the initial sliders and for the "Reset" button.
 *   defaultParameterValues(['A', 'w']) -> { A: 1, w: 1 }
 */
export function defaultParameterValues(names) {
  return Object.fromEntries(names.map((name) => [name, 1]))
}
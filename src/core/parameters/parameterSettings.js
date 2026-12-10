// Pure logic for slider settings. No React here.
//
// One parameter's setting looks like:
//   { value, min, max, step, initial }
// `initial` is a frozen copy of {value, min, max, step} used by "Reset".
// A whole set of settings is an object keyed by parameter name: { A: {...}, w: {...} }.
// Nothing is ever modified; every function returns new objects.

export const DEFAULT_SETTING = Object.freeze({ value: 1, min: -10, max: 10, step: 0.1 })

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
const isNumber = (x) => typeof x === 'number' && Number.isFinite(x)

export function createSetting(overrides = {}) {
  const { value, min, max, step } = { ...DEFAULT_SETTING, ...overrides }
  const initial = Object.freeze({ value, min, max, step })
  return { value, min, max, step, initial }
}

/** Fresh settings for these names, using any per-name overrides (e.g. from a preset). */
export function buildSettings(names, overrides = {}) {
  return Object.fromEntries(
    names.map((name) => [name, createSetting(Object.hasOwn(overrides, name) ? overrides[name] : {})]),
  )
}

/**
 * The expression changed: keep the settings of parameters that still exist,
 * create defaults for new ones, and drop the ones that disappeared.
 */
export function reconcileSettings(previous, names) {
  return Object.fromEntries(
    names.map((name) => [name, Object.hasOwn(previous, name) ? previous[name] : createSetting()]),
  )
}

/** Set the value. If it lies outside the slider range, the range grows to include it. */
export function setValue(setting, value) {
  if (!isNumber(value)) return setting
  return { ...setting, value, min: Math.min(setting.min, value), max: Math.max(setting.max, value) }
}

/** Change min, max and/or step. Invalid combinations are ignored. The value is kept inside the range. */
export function setRange(setting, changes) {
  const { min = setting.min, max = setting.max, step = setting.step } = changes
  if (![min, max, step].every(isNumber) || !(min < max) || !(step > 0)) return setting
  return { ...setting, min, max, step, value: clamp(setting.value, min, max) }
}

export function resetSetting(setting) {
  return { ...setting.initial, initial: setting.initial }
}

export function resetAll(settings) {
  return Object.fromEntries(Object.entries(settings).map(([name, s]) => [name, resetSetting(s)]))
}

/** { A: {value: 2, ...}, w: {...} }  ->  { A: 2, w: 1 } */
export function settingsToValues(settings) {
  return Object.fromEntries(Object.entries(settings).map(([name, s]) => [name, s.value]))
}
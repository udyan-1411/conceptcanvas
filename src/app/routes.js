import { SIMULATIONS } from './simulations.js'

/** '' -> '/',  '/explorer/' -> '/explorer',  '/explorer?x=1' -> '/explorer' */
export function normalizePath(path) {
  const clean = String(path ?? '').split('?')[0].replace(/\/+$/, '')
  return clean === '' ? '/' : clean
}

/** The available simulation that lives at this path, or null. */
export function findSimulationByPath(path) {
  const wanted = normalizePath(path)
  return SIMULATIONS.find((s) => s.status === 'available' && s.path === wanted) ?? null
}
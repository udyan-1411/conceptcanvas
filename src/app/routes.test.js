import { describe, it, expect } from 'vitest'
import { findSimulationByPath, normalizePath } from './routes.js'
import { SIMULATIONS } from './simulations.js'

describe('normalizePath', () => {
  it('handles empty paths, trailing slashes and queries', () => {
    expect(normalizePath('')).toBe('/')
    expect(normalizePath(undefined)).toBe('/')
    expect(normalizePath('/')).toBe('/')
    expect(normalizePath('/explorer/')).toBe('/explorer')
    expect(normalizePath('/explorer?x=1')).toBe('/explorer')
  })
})

describe('findSimulationByPath', () => {
  it('finds the explorer', () => {
    expect(findSimulationByPath('/explorer').id).toBe('explorer')
    expect(findSimulationByPath('/explorer/').id).toBe('explorer')
  })
  it('finds the Fourier visualiser', () => {
    expect(findSimulationByPath('/fourier').id).toBe('fourier')
  })
    it('finds the convolution visualiser', () => {
    expect(findSimulationByPath('/convolution').id).toBe('convolution')
  })
  it('returns null for the homepage, unknown pages and "coming soon" simulations', () => {
    expect(findSimulationByPath('/')).toBeNull()
    expect(findSimulationByPath('/nope')).toBeNull()
    expect(findSimulationByPath('/vector-fields')).toBeNull()
  })
})

describe('simulation registry', () => {
  it('has unique ids and a preview for every entry', () => {
    expect(new Set(SIMULATIONS.map((s) => s.id)).size).toBe(SIMULATIONS.length)
    for (const s of SIMULATIONS) expect(typeof s.Preview).toBe('function')
  })
  it('gives every available simulation a unique path and a page', () => {
    const available = SIMULATIONS.filter((s) => s.status === 'available')
    expect(available.length).toBeGreaterThan(0)
    expect(new Set(available.map((s) => s.path)).size).toBe(available.length)
    for (const s of available) {
      expect(s.path.startsWith('/')).toBe(true)
      expect(typeof s.Page).toBe('function')
    }
  })
  it('lists only Vector Fields as coming soon', () => {
    const soon = SIMULATIONS.filter((s) => s.status === 'soon').map((s) => s.title)
    expect(soon).toEqual(['Vector Fields'])
  })
})
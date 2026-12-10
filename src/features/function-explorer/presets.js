// Example functions. `parameters` gives each slider a sensible start value and range.
// Multiplication is always written with an explicit *.

export const PRESETS = [
  {
    id: 'sinusoid',
    label: 'Sinusoid',
    expression: 'A*sin(w*x+p)',
    parameters: {
      A: { value: 1, min: -5, max: 5, step: 0.1 },
      w: { value: 1, min: 0, max: 10, step: 0.1 },
      p: { value: 0, min: -6.28, max: 6.28, step: 0.05 },
    },
  },
  {
    id: 'quadratic',
    label: 'Quadratic',
    expression: 'a*x^2+b*x+c',
    parameters: {
      a: { value: 1, min: -5, max: 5, step: 0.1 },
      b: { value: 0, min: -10, max: 10, step: 0.1 },
      c: { value: 0, min: -10, max: 10, step: 0.1 },
    },
  },
  {
    id: 'decay',
    label: 'Exponential decay',
    expression: 'A*exp(-k*x)',
    parameters: {
      A: { value: 1, min: -5, max: 5, step: 0.1 },
      k: { value: 1, min: -2, max: 5, step: 0.05 },
    },
  },
  {
    id: 'damped',
    label: 'Damped oscillation',
    expression: 'A*exp(-k*x)*cos(w*x)',
    parameters: {
      A: { value: 1, min: -5, max: 5, step: 0.1 },
      k: { value: 0.2, min: 0, max: 2, step: 0.05 },
      w: { value: 5, min: 0, max: 20, step: 0.1 },
    },
  },
  {
    id: 'gaussian',
    label: 'Gaussian',
    expression: 'A*exp(-(x-m)^2/(2*s^2))',
    parameters: {
      A: { value: 1, min: -5, max: 5, step: 0.1 },
      m: { value: 0, min: -5, max: 5, step: 0.1 },
      s: { value: 1, min: 0.1, max: 5, step: 0.05 },
    },
  },
]
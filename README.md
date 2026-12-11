# ConceptCanvas

**Understand, don’t memorise.**

ConceptCanvas is a free, interactive maths learning tool. Instead of staring at a formula, you push and pull on it: change a number, watch the graph respond, and see *why* the formula behaves the way it does. Everything runs in your browser, with no backend, no accounts and no paid services.

**Live site:** https://udyan-1411.github.io/conceptcanvas/#/

## Why

Textbook formulas like `A sin(ωx + φ)`, Fourier series and convolution are usually taught as symbols to be memorised. They are much easier to understand when you can see what each part does. ConceptCanvas is a small collection of focused visualisations built around that idea.

## The simulations

### Function Explorer
- Type any expression, such as `A*sin(w*x+p)` or `a*x^2+b*x+c`. Every parameter is **detected automatically** and gets a slider.
- The graph updates instantly as you drag; type exact values, or change each slider's min, max and step.
- Typeset equation preview (KaTeX) and clear error messages, with hints for common mistakes such as `ln(x)` or `Asin(...)`.
- Presets for sinusoids, quadratics, exponential decay, damped oscillation and Gaussians.
- Pan, zoom and reset the graph; poles and jumps (`tan x`, `1/x`, `floor x`) are drawn correctly.

### Fourier Series
- Square, sawtooth and triangle waves approximated by 1–50 harmonics.
- Target waveform, approximation and optionally every individual harmonic on one graph, with a legend.
- Adjustable amplitude, play/pause animation that adds terms one by one, and a harmonic spectrum.
- The series formula (KaTeX) updates with the waveform and N. Short notes on odd/even harmonics and the Gibbs phenomenon.

### Convolution
- The flip, shift, multiply, integrate method for three signal pairs: two pulses, pulse and exponential, two exponentials.
- Drag the time shift *t*: see the flipped signal slide, the overlap shaded, and a marker traced along the output *y(t)* with its numerical value.
- The convolution integral is shown in KaTeX with a short step-by-step explanation.

## Tech stack

React · Vite · Tailwind CSS · Math.js · KaTeX · Vitest · custom Canvas 2D renderer · JavaScript

No backend and no paid APIs. Hosted on GitHub Pages and deployed with GitHub Actions.

## Architecture

```
src/
├── app/          hash routing and the simulation registry
├── components/   shared UI: layout, cards, SVG previews, number field, KaTeX wrapper
├── core/         pure maths, no React
│   ├── expression/   safe expression parser, parameter detection, evaluator
│   ├── parameters/   slider settings logic
│   ├── sampling/     function -> polylines, with pole/jump/domain-edge handling
│   ├── fourier/
│   └── convolution/
├── graph/        reusable Canvas 2D renderer (viewport, ticks, grid, curves) + GraphCanvas component
├── features/     one folder per simulation: state reducer, components, tests
└── pages/        thin page wrappers
```

Design decisions:
- **Safe by construction.** User expressions are parsed with Math.js and checked against an allow-list of functions and operators (default deny); arbitrary JavaScript is never executed.
- **Maths is separate from the UI.** Everything in `core/` is plain functions with unit tests; state lives in pure reducers.
- **One renderer for every simulation.** The Canvas renderer handles high-DPI screens, adaptive grid lines, pan/zoom, shaded areas and markers.
- **Adding a simulation** takes three steps: build the feature, add a page, add one entry to `src/app/simulations.js`. The homepage card, navigation and route follow automatically.
- **GitHub Pages friendly.** Hash-based routing (`/#/explorer`) and a relative Vite `base`.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 200+ automated tests
npm run build    # production build in dist/
```

## How Claude assisted

ConceptCanvas was built over a short hackathon with **Claude (Anthropic)** as a pair-programming partner and technical mentor. Claude proposed the architecture, wrote and explained the code milestone by milestone (expression engine, renderer, each simulation), wrote the unit tests, and checked numerical results and rendered output while developing. I set the product direction and scope, made the design decisions, ran and tested every milestone locally, and reviewed the results in the browser.

## Known limitations

- Multiplication between named variables must be written explicitly (`A*sin(w*x)`); `2x` and `2(x+1)` work.
- The Function Explorer plots one equation at a time.
- The graph supports mouse and trackpad zoom; there is no touch pinch-zoom yet.

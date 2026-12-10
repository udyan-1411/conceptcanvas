import { SIMULATIONS } from '../app/simulations.js'
import { HeroIllustration } from '../components/previews/previews.jsx'
import SimulationCard from '../components/SimulationCard.jsx'

const APPROACH = [
  { title: 'Predict', text: 'Before touching a slider, guess what will happen to the graph.' },
  { title: 'Experiment', text: 'Change one thing at a time and watch the picture respond.' },
  { title: 'Explain', text: 'Put the pattern into your own words. That is understanding.' },
]

export default function HomePage() {
  const firstAvailable = SIMULATIONS.find((s) => s.status === 'available')

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 md:grid-cols-2 md:gap-16 md:px-8 md:py-24">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Interactive STEM learning</p>
          <h1 className="mt-5 font-display text-5xl leading-[1.05] tracking-tight md:text-7xl">
            Understand, don’t memorise.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            ConceptCanvas turns abstract mathematics into pictures you can push and pull. Change a
            number, watch the graph respond, and see why a formula behaves the way it does.
          </p>
          <a
            href={`#${firstAvailable.path}`}
            className="mt-9 inline-flex items-center gap-3 bg-ink px-6 py-3.5 text-sm font-medium text-paper transition-colors hover:bg-accent"
          >
            Open the {firstAvailable.title}
            <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="border border-rule">
          <HeroIllustration className="block w-full" />
        </div>
      </section>

      <section className="border-t border-rule bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">Simulations</h2>
          <p className="mt-3 max-w-xl text-muted">
            Each one is built around a single idea, so you can build intuition before the formulas.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {SIMULATIONS.map((simulation) => (
              <SimulationCard key={simulation.id} simulation={simulation} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-rule">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-3 md:px-8 md:py-20">
          {APPROACH.map((step, i) => (
            <div key={step.title}>
              <p className="font-display text-sm text-accent">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 font-display text-2xl tracking-tight">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
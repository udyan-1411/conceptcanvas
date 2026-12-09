import { parse } from 'mathjs'

export default function App() {
  // Parse once, then evaluate with x = 3. Expect 7.
  const compiled = parse('2x + 1').compile()
  const result = compiled.evaluate({ x: 3 })

  return (
    <main className="min-h-screen bg-white text-neutral-900 p-12">
      <h1 className="text-4xl font-semibold tracking-tight">ConceptCanvas</h1>
      <p className="mt-4 text-neutral-500">
        Math.js says 2x + 1 at x = 3 is <strong>{result}</strong>.
      </p>
    </main>
  )
}
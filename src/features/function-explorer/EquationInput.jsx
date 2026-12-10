import EquationPreview from './EquationPreview.jsx'

export default function EquationInput({ text, expression, error, onTextChange }) {
  return (
    <section>
      <label htmlFor="equation" className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
        Equation
      </label>
      <div className="mt-2 flex items-baseline gap-2 border-b border-neutral-300 focus-within:border-neutral-900">
        <span className="font-mono text-neutral-400">y =</span>
        <input
          id="equation"
          type="text"
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          aria-invalid={error ? 'true' : 'false'}
          className="w-full bg-transparent py-1.5 font-mono text-base outline-none"
        />
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error.message}
          {error.position ? ` (character ${error.position})` : ''}
        </p>
      ) : (
        <p className="mt-2 text-xs text-neutral-400">Write * between named variables: A*sin(w*x+p)</p>
      )}
      <EquationPreview tex={expression?.tex} />
    </section>
  )
}
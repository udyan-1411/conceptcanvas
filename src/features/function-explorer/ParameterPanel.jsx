import ParameterRow from './ParameterRow.jsx'

export default function ParameterPanel({ names, settings, onValueChange, onRangeChange, onReset }) {
  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-medium tracking-wide text-neutral-500 uppercase">Parameters</h2>
        {names.length > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="text-sm text-neutral-600 underline-offset-4 hover:underline"
          >
            Reset parameters
          </button>
        )}
      </div>
      {names.length === 0 ? (
        <p className="mt-2 text-sm text-neutral-400">
          No adjustable parameters yet. Any letter other than x becomes one, for example a*x+b.
        </p>
      ) : (
        <div className="mt-1 divide-y divide-neutral-100">
          {names.map((name) => (
            <ParameterRow
              key={name}
              name={name}
              setting={settings[name]}
              onValueChange={onValueChange}
              onRangeChange={onRangeChange}
            />
          ))}
        </div>
      )}
    </section>
  )
}
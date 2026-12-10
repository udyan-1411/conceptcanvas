export default function PresetList({ presets, activeText, onSelect }) {
  return (
    <section>
      <h2 className="text-xs font-medium tracking-wide text-neutral-500 uppercase">Examples</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {presets.map((preset) => {
          const active = preset.expression === activeText
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelect(preset)}
              aria-pressed={active}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                active
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-300 text-neutral-700 hover:border-neutral-500'
              }`}
            >
              {preset.label}
            </button>
          )
        })}
      </div>
    </section>
  )
}
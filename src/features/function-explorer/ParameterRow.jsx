import NumberField from '../../components/NumberField.jsx'

export default function ParameterRow({ name, setting, onValueChange, onRangeChange }) {
  const sliderId = `slider-${name}`
  return (
    <div className="py-3">
      <div className="flex items-center gap-3">
        <label htmlFor={sliderId} className="w-6 font-mono text-base">{name}</label>
        <input
          id={sliderId}
          type="range"
          min={setting.min}
          max={setting.max}
          step={setting.step}
          value={setting.value}
          onChange={(e) => onValueChange(name, Number(e.target.value))}
          className="min-w-0 flex-1 accent-blue-600"
        />
        <NumberField
          value={setting.value}
          onCommit={(v) => onValueChange(name, v)}
          label={`${name} value`}
          className="w-20"
        />
      </div>
      <details className="mt-1 pl-9 text-xs text-neutral-500">
        <summary className="cursor-pointer select-none">Range</summary>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {['min', 'max', 'step'].map((field) => (
            <label key={field} className="flex flex-col gap-1">
              {field}
              <NumberField
                value={setting[field]}
                onCommit={(v) => onRangeChange(name, { [field]: v })}
                label={`${name} ${field}`}
                className="w-full"
              />
            </label>
          ))}
        </div>
      </details>
    </div>
  )
}
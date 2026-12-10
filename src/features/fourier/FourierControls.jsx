import NumberField from '../../components/NumberField.jsx'
import { WAVEFORMS } from '../../core/fourier/fourier.js'
import { MAX_AMPLITUDE, MAX_TERMS, MIN_AMPLITUDE, MIN_TERMS } from './fourierState.js'

const label = 'text-xs font-medium tracking-wide text-neutral-500 uppercase'
const outlineButton = 'border border-neutral-300 px-4 py-2 text-sm hover:border-neutral-500'

function Checkbox({ checked, onChange, children }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={onChange} className="size-4 accent-blue-600" />
      {children}
    </label>
  )
}

export default function FourierControls({ state, dispatch }) {
  const { waveform, terms, amplitude, showTarget, showHarmonics, playing } = state
  return (
    <div className="flex flex-col gap-5">
      <section>
        <h2 className={label}>Waveform</h2>
        <div className="mt-2 grid grid-cols-3 border border-neutral-300">
          {Object.values(WAVEFORMS).map((w) => (
            <button
              key={w.id}
              type="button"
              aria-pressed={waveform === w.id}
              onClick={() => dispatch({ type: 'SET_WAVEFORM', waveform: w.id })}
              className={`px-2 py-2 text-sm transition-colors ${waveform === w.id ? 'bg-ink text-paper' : 'hover:bg-neutral-100'}`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <label htmlFor="terms" className={label}>Harmonics (N)</label>
          <NumberField value={terms} onCommit={(value) => dispatch({ type: 'SET_TERMS', value })} label="Number of harmonics" className="w-16" />
        </div>
        <input
          id="terms" type="range" min={MIN_TERMS} max={MAX_TERMS} step="1" value={terms}
          onChange={(e) => dispatch({ type: 'SET_TERMS', value: Number(e.target.value) })}
          className="mt-2 w-full accent-blue-600"
        />
      </section>

      <section>
        <div className="flex items-center justify-between">
          <label htmlFor="amplitude" className={label}>Amplitude (A)</label>
          <NumberField value={amplitude} onCommit={(value) => dispatch({ type: 'SET_AMPLITUDE', value })} label="Amplitude" className="w-16" />
        </div>
        <input
          id="amplitude" type="range" min={MIN_AMPLITUDE} max={MAX_AMPLITUDE} step="0.1" value={amplitude}
          onChange={(e) => dispatch({ type: 'SET_AMPLITUDE', value: Number(e.target.value) })}
          className="mt-2 w-full accent-blue-600"
        />
      </section>

      <section className="flex flex-col gap-2">
        <Checkbox checked={showTarget} onChange={() => dispatch({ type: 'TOGGLE_TARGET' })}>Show target waveform</Checkbox>
        <Checkbox checked={showHarmonics} onChange={() => dispatch({ type: 'TOGGLE_HARMONICS' })}>Show individual harmonics</Checkbox>
      </section>

      <section className="flex gap-2">
        <button
          type="button"
          onClick={() => dispatch({ type: playing ? 'PAUSE' : 'PLAY' })}
          className="bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-accent"
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={() => dispatch({ type: 'RESET' })} className={outlineButton}>Reset</button>
      </section>
    </div>
  )
}
import { BY_WAVEFORM, GENERAL } from './content.js'

export default function Explanation({ waveform }) {
  const info = BY_WAVEFORM[waveform]
  const items = [
    ...GENERAL,
    { title: 'Odd and even harmonics', text: info.oddEven },
    { title: 'Gibbs phenomenon', text: info.gibbs },
  ]
  return (
    <section>
      <h2 className="text-xs font-medium tracking-wide text-neutral-500 uppercase">How to read this</h2>
      <p className="mt-2 text-sm text-muted">{info.about}</p>
      <dl className="mt-3 space-y-3">
        {items.map((item) => (
          <div key={item.title}>
            <dt className="font-display text-base">{item.title}</dt>
            <dd className="mt-0.5 text-sm leading-relaxed text-muted">{item.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
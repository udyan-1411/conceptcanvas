/** One simulation on the homepage. Available ones are links; the rest are marked "Coming soon". */
export default function SimulationCard({ simulation }) {
  const { title, summary, status, path, Preview } = simulation
  const available = status === 'available'

  const content = (
    <>
      <div className={`bg-grid border-b border-rule ${available ? '' : 'opacity-70'}`}>
        <Preview className="block w-full" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-6">
        <h3 className="font-display text-2xl tracking-tight">{title}</h3>
        <p className="text-sm leading-relaxed text-muted">{summary}</p>
        <p className="mt-auto pt-5 text-sm">
          {available ? (
            <span className="font-medium">
              Open simulation{' '}
              <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span>
            </span>
          ) : (
            <span className="text-xs tracking-widest text-muted uppercase">Coming soon</span>
          )}
        </p>
      </div>
    </>
  )

  const base = 'flex h-full flex-col border border-rule bg-white'
  return available ? (
    <a href={`#${path}`} className={`${base} group transition-colors hover:border-ink`}>{content}</a>
  ) : (
    <div className={base}>{content}</div>
  )
}
export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 md:px-8">
      <h1 className="font-display text-5xl tracking-tight">Page not found</h1>
      <p className="mt-4 text-muted">That address doesn’t lead anywhere yet.</p>
      <a href="#/" className="mt-8 inline-block border-b border-ink pb-0.5">Back to the homepage</a>
    </section>
  )
}
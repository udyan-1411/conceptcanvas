import { SIMULATIONS } from '../app/simulations.js'

const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  ...SIMULATIONS.filter((s) => s.status === 'available').map((s) => ({ label: s.navLabel ?? s.title, path: s.path })),
]

function LogoMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <rect x="0.75" y="0.75" width="24.5" height="24.5" className="stroke-ink" strokeWidth="1.5" />
      <path d="M3 13 C 6.5 3, 10 3, 13 13 S 19.5 23, 23 13" className="stroke-accent" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function SiteHeader({ path }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-rule bg-paper px-5 md:px-8">
      <a href="#/" className="flex items-center gap-3">
        <LogoMark />
        <span className="hidden font-display text-xl tracking-tight sm:inline">ConceptCanvas</span>
      </a>
      <nav aria-label="Main" className="flex items-center gap-4 text-sm sm:gap-6">
        {NAV_ITEMS.map((item) => {
          const active = item.path === path
          return (
            <a
              key={item.path}
              href={`#${item.path}`}
              aria-current={active ? 'page' : undefined}
              className={`border-b py-1 transition-colors ${active ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'}`}
            >
              {item.label}
            </a>
          )
        })}
      </nav>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="border-t border-rule px-5 py-8 text-sm text-muted md:px-8">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 md:flex-row">
        <span className="font-display text-base text-ink">ConceptCanvas</span>
        <span>Made at IIT Delhi. Everything runs in your browser: free, no accounts.</span>
      </div>
    </footer>
  )
}

/**
 * The frame around every page: header with navigation, content, footer.
 * fullHeight = true is for simulations: they fill the window and the page does not scroll.
 */
export default function AppLayout({ path, fullHeight = false, children }) {
  return (
    <div className={`flex flex-col bg-paper ${fullHeight ? 'h-dvh' : 'min-h-dvh'}`}>
      <SiteHeader path={path} />
      <div className={fullHeight ? 'flex min-h-0 flex-1 flex-col' : 'flex-1'}>{children}</div>
      {!fullHeight && <SiteFooter />}
    </div>
  )
}
const button =
  'rounded border border-neutral-300 bg-white/90 px-3 py-1.5 text-sm text-neutral-700 hover:bg-white hover:border-neutral-500'

/** Zoom and reset buttons floating over the graph. */
export default function ViewControls({ onZoomIn, onZoomOut, onReset }) {
  return (
    <div className="absolute right-4 bottom-4 flex gap-2">
      <button type="button" onClick={onZoomIn} aria-label="Zoom in" className={button}>+</button>
      <button type="button" onClick={onZoomOut} aria-label="Zoom out" className={button}>−</button>
      <button type="button" onClick={onReset} className={button}>Reset view</button>
    </div>
  )
}
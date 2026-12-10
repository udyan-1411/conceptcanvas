import { useCallback, useEffect, useRef } from 'react'
import { renderGraph } from './renderGraph.js'
import { lightTheme } from './theme.js'
import { panView, zoomAt } from './viewport.js'

/**
 * An interactive graph. It is a "controlled component": the parent owns the
 * view and this component asks for changes through onViewChange.
 *
 *   view         : { centerX, centerY, scaleX, scaleY }
 *   onViewChange : (newView) => void      called while panning and zooming
 *   functions    : [{ evaluate: (x) => number, color?, visible? }]
 *
 * Drag to pan. Scroll (or pinch on a trackpad) to zoom toward the pointer.
 */
export default function GraphCanvas({ view, onViewChange, functions, theme = lightTheme, className = '' }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const sizeRef = useRef({ width: 0, height: 0 })
  const frameRef = useRef(0)

  // "Latest value" refs: native event listeners are attached only once, so they
  // read the newest props through these refs instead of using stale copies.
  const viewRef = useRef(view)
  const onViewChangeRef = useRef(onViewChange)
  const drawDataRef = useRef({ functions, theme })
  useEffect(() => {
    viewRef.current = view
    onViewChangeRef.current = onViewChange
    drawDataRef.current = { functions, theme }
  })

  // Draw at most once per screen refresh, however many things changed.
  const requestDraw = useCallback(() => {
    if (frameRef.current) return
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0
      const canvas = canvasRef.current
      const { width, height } = sizeRef.current
      if (!canvas || width === 0 || height === 0) return

      // High-DPI: the canvas has dpr times more pixels than its CSS size, and we
      // scale the drawing so we can keep thinking in CSS pixels.
      const dpr = window.devicePixelRatio || 1
      const pixelWidth = Math.round(width * dpr)
      const pixelHeight = Math.round(height * dpr)
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth
        canvas.height = pixelHeight
      }
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const { functions, theme } = drawDataRef.current
      renderGraph(ctx, { width, height }, viewRef.current, functions, theme)
    })
  }, [])

  // Redraw whenever the view, the functions or the theme change.
  useEffect(() => {
    requestDraw()
  }, [view, functions, theme, requestDraw])

  // Follow the size of the container (window resize, sidebar toggle, rotating a phone ...).
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect
      sizeRef.current = { width, height }
      requestDraw()
    })
    observer.observe(containerRef.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frameRef.current)
      frameRef.current = 0
    }
  }, [requestDraw])

  // Mouse, touch and wheel interaction.
  useEffect(() => {
    const canvas = canvasRef.current
    let lastPointer = null

    // Store the new view in viewRef immediately: several events can arrive before
    // React re-renders, and each must build on the previous result.
    const commit = (next) => {
      viewRef.current = next
      onViewChangeRef.current(next)
    }

    const onPointerDown = (event) => {
      if (event.button !== 0) return
      lastPointer = { x: event.clientX, y: event.clientY }
      canvas.setPointerCapture(event.pointerId) // keep receiving moves even outside the canvas
    }
    const onPointerMove = (event) => {
      if (!lastPointer) return
      const dx = event.clientX - lastPointer.x
      const dy = event.clientY - lastPointer.y
      lastPointer = { x: event.clientX, y: event.clientY }
      commit(panView(viewRef.current, dx, dy))
    }
    const onPointerEnd = () => {
      lastPointer = null
    }

    const onWheel = (event) => {
      event.preventDefault() // stop the page from scrolling while zooming
      const rect = canvas.getBoundingClientRect()
      const px = event.clientX - rect.left
      const py = event.clientY - rect.top

      // Normalise units: some mice report lines or pages instead of pixels.
      let delta = event.deltaY
      if (event.deltaMode === 1) delta *= 16
      if (event.deltaMode === 2) delta *= 100
      delta = Math.max(-120, Math.min(120, delta))

      // A trackpad pinch arrives as a wheel event with ctrlKey set and small deltas.
      const sensitivity = event.ctrlKey ? 0.01 : 0.0015
      const factor = Math.exp(-delta * sensitivity)
      commit(zoomAt(viewRef.current, sizeRef.current, px, py, factor))
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerEnd)
    canvas.addEventListener('pointercancel', onPointerEnd)
    // passive: false is required, otherwise preventDefault() is ignored for wheel events.
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerEnd)
      canvas.removeEventListener('pointercancel', onPointerEnd)
      canvas.removeEventListener('wheel', onWheel)
    }
  }, [])

  return (
    <div ref={containerRef} className={`overflow-hidden ${className || 'relative'}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Interactive graph. Drag to pan, scroll to zoom."
        className="absolute inset-0 block h-full w-full cursor-grab touch-none active:cursor-grabbing"
      />
    </div>
  )
}
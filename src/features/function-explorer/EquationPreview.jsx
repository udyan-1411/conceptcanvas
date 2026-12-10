import { useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

/** Typeset equation. The LaTeX comes from our validated expression tree, never from raw user text. */
export default function EquationPreview({ tex }) {
  const html = useMemo(
    () => (tex ? katex.renderToString(`y = ${tex}`, { throwOnError: false }) : ''),
    [tex],
  )
  return (
    <div
      className="flex min-h-12 items-center overflow-x-auto py-1 text-lg"
      aria-label="Formatted equation"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
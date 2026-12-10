import { useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

/** Typeset LaTeX. Only pass LaTeX written by us, never raw user input. */
export default function Tex({ tex, display = false, className = '' }) {
  const html = useMemo(() => katex.renderToString(tex, { displayMode: display, throwOnError: false }), [tex, display])
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
}
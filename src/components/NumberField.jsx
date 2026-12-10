import { useState } from 'react'
import { formatNumber } from '../lib/formatNumber.js'

/**
 * A text box for one number. While you type, the text is a private "draft";
 * the number is committed when you press Enter or leave the box. Invalid text
 * is discarded and the previous number comes back.
 */
export default function NumberField({ value, onCommit, label, className = '' }) {
  const [draft, setDraft] = useState(null) // null = not editing

  const commit = () => {
    if (draft !== null && draft.trim() !== '') {
      const parsed = Number(draft)
      if (Number.isFinite(parsed)) onCommit(parsed)
    }
    setDraft(null)
  }

  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={label}
      value={draft ?? formatNumber(value)}
      onFocus={(e) => {
        setDraft(formatNumber(value))
        e.target.select()
      }}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
      }}
      className={`rounded border border-neutral-300 bg-white px-2 py-1 text-right font-mono text-sm tabular-nums outline-none focus:border-neutral-500 ${className}`}
    />
  )
}
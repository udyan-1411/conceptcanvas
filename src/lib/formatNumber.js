// Shows a number without floating-point noise: 0.30000000000000004 -> "0.3".
export function formatNumber(value) {
  if (!Number.isFinite(value)) return String(value)
  return String(Number(value.toPrecision(6)))
}
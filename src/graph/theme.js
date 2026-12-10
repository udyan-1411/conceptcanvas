// Every colour, font and line width used by the renderer, in one place.
// A canvas cannot read CSS, so the "design tokens" live here as plain data.
// A dark theme later is just another object with the same keys.

export const lightTheme = {
  background: '#ffffff',
  gridMinor: '#f3f3f1',
  gridMajor: '#e6e6e2',
  axis: '#8a8a84',
  label: '#6b6b66',
  labelHalo: '#ffffff', // outline behind labels so they stay readable over curves
  font: '12px ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  curveWidth: 2.25,
  // Restrained, distinguishable colours, used in order for successive functions.
  palette: ['#2563eb', '#dc2626', '#059669', '#d97706', '#7c3aed', '#0891b2'],
}

export function paletteColor(theme, index) {
  return theme.palette[index % theme.palette.length]
}
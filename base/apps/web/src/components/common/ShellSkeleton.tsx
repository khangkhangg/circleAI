import type { CSSProperties } from 'react'

/**
 * The shell as grey bars: the same sidebar, header and rows, with the same inline sizes and --sk-* colours as the static
 * skeleton in index.html, so the page does not change between the two. No animation.
 */
const bar = (width: string, height = 12, extra: CSSProperties = {}): CSSProperties => ({
  width,
  height,
  borderRadius: 6,
  background: 'var(--sk-bar, #EEEEEA)',
  ...extra,
})
const line = '1px solid var(--sk-line, #E4E4DF)'
const ROWS = ['46%', '62%', '38%', '54%', '70%']
const SIDE = ['60%', '44%', '52%', '38%', '48%']

export function ShellSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} style={{ position: 'fixed', inset: 0, display: 'flex', background: 'var(--sk-bg, #FCFCFA)' }}>
      <div style={{ width: 'var(--sk-side-w, 260px)', flex: 'none', boxSizing: 'border-box', background: 'var(--sk-side, #F5F5F2)', borderRight: line, paddingTop: 16, overflow: 'hidden', display: 'var(--sk-side-show, block)' as CSSProperties['display'] }}>
        {SIDE.map((width) => (
          <div key={width} style={{ height: 32, margin: '0 8px', display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px' }}>
            <div style={bar('16px', 16, { flex: 'none' })} />
            <div style={bar(width)} />
          </div>
        ))}
      </div>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: 56, flex: 'none', boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 24px', borderBottom: line }}>
          <div style={bar('160px', 16)} />
        </div>
        <div style={{ padding: 24 }}>
          {ROWS.map((width) => (
            <div key={width} style={{ height: 40, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12, padding: '0 12px', borderBottom: line }}>
              <div style={bar('16px', 16, { flex: 'none', borderRadius: 999 })} />
              <div style={bar(width)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

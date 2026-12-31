import { afterEach, beforeEach } from 'bun:test'

type Viewport = { happyDOM: { setViewport: (size: { width: number; height?: number }) => void } }

/** The filters sit in the control row from 1280 px; happy-dom answers matchMedia from its viewport, not from innerWidth. */
export function wideScreen(width = 1440) {
  beforeEach(() => (window as unknown as Viewport).happyDOM.setViewport({ width }))
  afterEach(() => (window as unknown as Viewport).happyDOM.setViewport({ width: 1024 }))
}

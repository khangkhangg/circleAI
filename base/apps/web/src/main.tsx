import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from '@/app/App'
import { Providers } from '@/app/Providers'
import { whenStylesLoaded } from '@/lib/stylesReady'
import { bindVisibleViewport } from '@/lib/visibleViewport'
import { applyMotion, readMotion } from '@/lib/motion'

bindVisibleViewport()
applyMotion(readMotion())

// the static shell in index.html keeps painting until the stylesheet is in, then React replaces it
void whenStylesLoaded().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Providers>
        <App />
      </Providers>
    </StrictMode>,
  )
})

import { useEffect, useRef } from 'react'
import { initRenderer } from './game/renderer'

function App() {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!ref.current) return
    initRenderer(ref.current)
  }, [])

  return (
    <div
      data-testid="game-root"
      ref={ref}
      style={{ width: '100vw', height: '100vh' }}
    >
      <div data-hud="score" style={{ position: 'absolute', top: 12, left: 12 }}>
        Score 0
      </div>
    </div>
  )
}

export default App

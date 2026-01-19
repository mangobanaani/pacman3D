import { useEffect, useRef } from 'react'
import { initRenderer } from './game/renderer'
import { createGameRunner } from './game/runner'
import { initGameSystems } from './game/setup'
import { attachKeyboardControls } from './game/input/controls'

function App() {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!ref.current) return
    const { renderer, scene, camera } = initRenderer(ref.current)
    const runner = createGameRunner()
    let detach: (() => void) | null = null

    void initGameSystems(camera).then((systems) => {
      detach = attachKeyboardControls((dir) => systems.setDesiredDir(dir))
      runner.start(scene, camera, renderer, () => systems.update())
    })

    return () => {
      detach?.()
      runner.stop()
    }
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

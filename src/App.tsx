import { useEffect, useRef, useState } from 'react'
import { initRenderer } from './game/renderer'
import { createGameRunner } from './game/runner'
import { initGameSystems } from './game/setup'
import { attachKeyboardControls } from './game/input/controls'

const TITLE = 'PäkMän 3D'
const TITLE_COLORS = ['#ff0', '#ff0', '#0ff', '#0ff', '#f0f', '#f0f', '#fff', '#0ff', '#0ff']

function SineTitle() {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let id: number
    const animate = () => {
      setTick(t => t + 1)
      id = requestAnimationFrame(animate)
    }
    id = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <div style={{
      position: 'absolute',
      top: 8,
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      pointerEvents: 'none',
      zIndex: 10,
    }}>
      <div style={{
        display: 'flex',
        gap: 4,
        fontFamily: '"Press Start 2P", "Courier New", monospace',
        fontSize: 32,
        fontWeight: 'bold',
        textShadow: '0 0 10px currentColor, 0 0 20px currentColor',
      }}>
        {TITLE.split('').map((char, i) => {
          const offset = Math.sin((tick * 0.08) + i * 0.8) * 12
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                transform: `translateY(${offset}px)`,
                color: TITLE_COLORS[i % TITLE_COLORS.length],
              }}
            >
              {char}
            </span>
          )
        })}
      </div>
      <div style={{
        marginTop: 8,
        fontSize: 10,
        fontFamily: 'Georgia, serif',
        color: '#888',
        letterSpacing: 1,
      }}>
        (c) Mangobanaani 2026. Licensed under GPLv3
      </div>
    </div>
  )
}

function App() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [powerTime, setPowerTime] = useState(0)
  const [gameOver, setGameOver] = useState(false)

  useEffect(() => {
    if (!ref.current) return
    const { renderer, scene, camera } = initRenderer(ref.current)
    const runner = createGameRunner()
    let detach: (() => void) | null = null

    void initGameSystems(camera, scene).then((systems) => {
      detach = attachKeyboardControls(
        (dir) => systems.setDesiredDir(dir),
        (delta) => systems.rotateCamera(delta),
        (delta) => systems.changeCameraHeight(delta),
        () => systems.getCameraHeading()
      )
      runner.start(scene, camera, renderer, () => {
        systems.update()
        setScore(systems.getScore())
        setLevel(systems.getLevel())
        setPowerTime(systems.getPowerTimeLeft())
        setGameOver(systems.isGameOver())
      })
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
      <SineTitle />
      <div data-hud="score" style={{ position: 'absolute', top: 60, left: 12, color: '#fff', fontFamily: 'monospace', fontSize: 24, zIndex: 10 }}>
        Score: {score} | Level: {level}
      </div>
      {powerTime > 0 && (
        <div data-hud="power" style={{ position: 'absolute', top: 96, left: 12, color: '#ff0', fontFamily: 'monospace', fontSize: 20, textShadow: '0 0 10px #ff0', zIndex: 10 }}>
          SPEED x2: {powerTime}s
        </div>
      )}
      {gameOver && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: '#f00',
          fontFamily: 'monospace',
          fontSize: 64,
          fontWeight: 'bold',
          textShadow: '0 0 20px #f00, 0 0 40px #f00',
          textAlign: 'center',
          zIndex: 10,
        }}>
          GAME OVER
          <div style={{ fontSize: 24, color: '#fff', marginTop: 20 }}>
            Final Score: {score}
          </div>
          <div style={{ fontSize: 18, color: '#aaa', marginTop: 10 }}>
            Refresh to play again
          </div>
        </div>
      )}
    </div>
  )
}

export default App

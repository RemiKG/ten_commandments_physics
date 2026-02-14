import { useMemo, useState } from 'react'
import { COMMANDMENTS, createInitialAmmoState } from './constants'
import { useMatterScene } from './useMatterScene'

const RUN_STATE_LABELS = {
  running: 'Running',
  won: 'Won',
  failed: 'Failed',
}

function formatSeconds(seconds) {
  return `${seconds.toFixed(1)}s`
}

export function GameShell() {
  const [ammo, setAmmo] = useState(() => createInitialAmmoState())
  const { canvasRef, metrics, resetWorld } = useMatterScene()
  const runStateLabel = RUN_STATE_LABELS[metrics.runState] ?? RUN_STATE_LABELS.running

  const totalAmmo = useMemo(
    () => Object.values(ammo).reduce((runningTotal, count) => runningTotal + count, 0),
    [ammo],
  )

  const handleReset = () => {
    setAmmo(createInitialAmmoState())
    resetWorld()
  }

  return (
    <div className="game-shell">
      <header className="top-hud">
        <div className="hud-group">
          <span className="hud-label">Mode</span>
          <span className="hud-value">Phase 1 Spine</span>
        </div>
        <div className="hud-group">
          <span className="hud-label">Run State</span>
          <span className={`hud-value hud-state hud-state-${metrics.runState}`}>{runStateLabel}</span>
        </div>
        <div className="hud-group">
          <span className="hud-label">Run Time</span>
          <span className="hud-value">{formatSeconds(metrics.runtimeSec)}</span>
        </div>
        <div className="hud-group">
          <span className="hud-label">Time Left</span>
          <span className="hud-value">{formatSeconds(metrics.timeLeftSec)}</span>
        </div>
        <div className="hud-group">
          <span className="hud-label">Atom Speed</span>
          <span className="hud-value">{metrics.atomSpeed.toFixed(2)}</span>
        </div>
        <div className="hud-group">
          <span className="hud-label">FPS</span>
          <span className="hud-value">{Math.round(metrics.fps)}</span>
        </div>
        <div className="hud-group">
          <span className="hud-label">Wall Hits</span>
          <span className="hud-value">{metrics.wallHits}</span>
        </div>
        <div className="hud-group">
          <span className="hud-label">Total Ammo</span>
          <span className="hud-value">{totalAmmo}</span>
        </div>
        <button type="button" className="hud-reset-button" onClick={handleReset}>
          Restart
        </button>
      </header>

      <main className="game-body">
        <aside className="commandments-panel" aria-label="Commandments Sidebar">
          <h2 className="panel-title">The 10 Commandments</h2>
          <p className="panel-subtitle">Drag-and-drop hooks come in Phase 2.</p>
          <ul className="commandment-list">
            {COMMANDMENTS.map((commandment) => (
              <li key={commandment.id} className="commandment-card">
                <div className="commandment-code">{commandment.code}</div>
                <div className="commandment-copy">
                  <h3>{commandment.name}</h3>
                  <p>{commandment.effect}</p>
                </div>
                <div className="commandment-ammo">x{ammo[commandment.id]}</div>
              </li>
            ))}
          </ul>
        </aside>

        <section className="simulation-stage" aria-label="Simulation">
          <div className="canvas-frame">
            <canvas ref={canvasRef} className="simulation-canvas" />
          </div>
        </section>
      </main>
    </div>
  )
}

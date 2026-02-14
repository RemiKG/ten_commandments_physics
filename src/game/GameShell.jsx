import { useEffect, useMemo, useState } from 'react'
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
  const [armedCommandId, setArmedCommandId] = useState(null)
  const [draggingCommandId, setDraggingCommandId] = useState(null)
  const {
    beginPlacementDrag,
    canvasRef,
    clearPlacementDrag,
    deployPlacement,
    metrics,
    placementFeedback,
    resetWorld,
    updatePlacementDrag,
  } = useMatterScene()
  const runStateLabel = RUN_STATE_LABELS[metrics.runState] ?? RUN_STATE_LABELS.running
  const commandmentNameById = useMemo(
    () => Object.fromEntries(COMMANDMENTS.map((commandment) => [commandment.id, commandment.name])),
    [],
  )
  const placementCommandId = draggingCommandId ?? armedCommandId

  const totalAmmo = useMemo(
    () => Object.values(ammo).reduce((runningTotal, count) => runningTotal + count, 0),
    [ammo],
  )

  const handleReset = () => {
    setAmmo(createInitialAmmoState())
    setArmedCommandId(null)
    setDraggingCommandId(null)
    clearPlacementDrag()
    resetWorld()
  }

  useEffect(() => {
    if (metrics.runState === 'running') {
      return
    }

    const cleanupTimer = window.setTimeout(() => {
      setArmedCommandId(null)
      setDraggingCommandId(null)
      clearPlacementDrag()
    }, 0)

    return () => {
      window.clearTimeout(cleanupTimer)
    }
  }, [clearPlacementDrag, metrics.runState])

  const consumeAmmoForCommandment = (commandmentId) => {
    setAmmo((previousAmmo) => ({
      ...previousAmmo,
      [commandmentId]: Math.max(0, (previousAmmo[commandmentId] ?? 0) - 1),
    }))
  }

  const handleCommandClick = (commandmentId) => {
    const hasAmmo = (ammo[commandmentId] ?? 0) > 0
    const runIsActive = metrics.runState === 'running'
    if (!hasAmmo || !runIsActive) {
      return
    }

    if (armedCommandId === commandmentId) {
      setArmedCommandId(null)
      if (!draggingCommandId) {
        clearPlacementDrag()
      }
      return
    }

    setArmedCommandId(commandmentId)
    beginPlacementDrag(commandmentId)
  }

  const handleCommandDragStart = (event, commandmentId) => {
    const hasAmmo = (ammo[commandmentId] ?? 0) > 0
    const runIsActive = metrics.runState === 'running'
    if (!hasAmmo || !runIsActive) {
      event.preventDefault()
      return
    }

    setArmedCommandId(null)
    setDraggingCommandId(commandmentId)
    beginPlacementDrag(commandmentId)
    event.dataTransfer.effectAllowed = 'copy'
    event.dataTransfer.setData('text/plain', commandmentId)
  }

  const handleCommandDragEnd = () => {
    setDraggingCommandId(null)
    if (armedCommandId) {
      beginPlacementDrag(armedCommandId)
      return
    }

    clearPlacementDrag()
  }

  const handleStageDragOver = (event) => {
    if (!draggingCommandId) {
      return
    }

    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
    updatePlacementDrag(event.clientX, event.clientY)
  }

  const handleStageDrop = (event) => {
    event.preventDefault()
    const commandmentId = draggingCommandId || event.dataTransfer.getData('text/plain')
    if (!commandmentId) {
      return
    }

    const deployment = deployPlacement(commandmentId, event.clientX, event.clientY)
    if (deployment.ok) {
      consumeAmmoForCommandment(commandmentId)
    }

    setDraggingCommandId(null)
    clearPlacementDrag()
  }

  const handleStageMouseMove = (event) => {
    if (!armedCommandId) {
      return
    }

    updatePlacementDrag(event.clientX, event.clientY)
  }

  const handleStageClick = (event) => {
    if (!armedCommandId) {
      return
    }

    const deployment = deployPlacement(armedCommandId, event.clientX, event.clientY)
    if (!deployment.ok) {
      return
    }

    consumeAmmoForCommandment(armedCommandId)
    if ((ammo[armedCommandId] ?? 0) <= 1) {
      setArmedCommandId(null)
      clearPlacementDrag()
      return
    }

    beginPlacementDrag(armedCommandId)
    updatePlacementDrag(event.clientX, event.clientY)
  }

  const panelSubtitleClassName = placementFeedback.active
    ? `panel-subtitle ${placementFeedback.isValid ? 'placement-valid' : 'placement-invalid'}`
    : 'panel-subtitle'

  return (
    <div className="game-shell">
      <header className="top-hud">
        <div className="hud-group">
          <span className="hud-label">Mode</span>
          <span className="hud-value">Phase 1 Spine</span>
        </div>
        <div className="hud-group">
          <span className="hud-label">Run State</span>
          <span
            className={`hud-value hud-state hud-state-${metrics.runState}`}
            data-testid="hud-run-state"
          >
            {runStateLabel}
          </span>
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
        <div className="hud-group">
          <span className="hud-label">Active Fx</span>
          <span className="hud-value">{metrics.activeEffects}</span>
        </div>
        <button
          type="button"
          className="hud-reset-button"
          onClick={handleReset}
          data-testid="restart-button"
        >
          Restart
        </button>
      </header>

      <main className="game-body">
        <aside className="commandments-panel" aria-label="Commandments Sidebar">
          <h2 className="panel-title">The 10 Commandments</h2>
          <p className={panelSubtitleClassName}>{placementFeedback.message}</p>
          <ul className="commandment-list">
            {COMMANDMENTS.map((commandment) => (
              <li
                key={commandment.id}
                className={`commandment-card${(ammo[commandment.id] ?? 0) === 0 ? ' is-disabled' : ''}${draggingCommandId === commandment.id ? ' is-dragging' : ''}${armedCommandId === commandment.id ? ' is-armed' : ''}`}
                draggable={(ammo[commandment.id] ?? 0) > 0 && metrics.runState === 'running'}
                onDragStart={(event) => handleCommandDragStart(event, commandment.id)}
                onDragEnd={handleCommandDragEnd}
                onClick={() => handleCommandClick(commandment.id)}
                data-testid={`command-${commandment.id}`}
                title={
                  (ammo[commandment.id] ?? 0) > 0
                    ? `Drag or click-to-arm ${commandmentNameById[commandment.id]}.`
                    : `${commandmentNameById[commandment.id]} is out of ammo.`
                }
              >
                <div className="commandment-code">{commandment.code}</div>
                <div className="commandment-copy">
                  <h3>{commandment.name}</h3>
                  <p>{commandment.effect}</p>
                </div>
                <div className="commandment-ammo" data-testid={`ammo-${commandment.id}`}>
                  x{ammo[commandment.id]}
                </div>
              </li>
            ))}
          </ul>
        </aside>

        <section
          className={`simulation-stage${placementCommandId ? ' is-drop-active' : ''}`}
          aria-label="Simulation"
          onDragOver={handleStageDragOver}
          onDrop={handleStageDrop}
          onMouseMove={handleStageMouseMove}
          onClick={handleStageClick}
          data-testid="simulation-stage"
        >
          <div className="canvas-frame">
            <canvas ref={canvasRef} className="simulation-canvas" />
          </div>
        </section>
      </main>
    </div>
  )
}

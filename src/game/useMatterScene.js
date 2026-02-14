import { useCallback, useEffect, useRef, useState } from 'react'
import Matter from 'matter-js'
import { PALETTE, WORLD_CONFIG } from './constants'

const { Bodies, Body, Composite, Engine, Events, Query, Runner, World } = Matter

const RUN_STATES = {
  running: 'running',
  won: 'won',
  failed: 'failed',
}

const COMMANDMENT_DEPLOYMENT_CONFIG = {
  singularity: {
    radius: 108,
    durationMs: 4600,
    effectType: 'radial_force',
    forceSign: 1,
    strength: 0.000055,
    fillColor: 'rgba(171, 109, 255, 0.18)',
    strokeColor: '#c79bff',
    coreColor: 'rgba(226, 196, 255, 0.92)',
  },
  repulsor: {
    radius: 108,
    durationMs: 4600,
    effectType: 'radial_force',
    forceSign: -1,
    strength: 0.00006,
    fillColor: 'rgba(79, 224, 255, 0.18)',
    strokeColor: '#7ff0ff',
    coreColor: 'rgba(197, 251, 255, 0.92)',
  },
}

const DEFAULT_DEPLOYMENT_CONFIG = {
  radius: 84,
  durationMs: 3600,
  effectType: 'zone',
  forceSign: 0,
  strength: 0,
  fillColor: 'rgba(255, 209, 102, 0.16)',
  strokeColor: '#ffd166',
  coreColor: 'rgba(255, 234, 183, 0.9)',
}

function getDeploymentConfig(commandId) {
  return COMMANDMENT_DEPLOYMENT_CONFIG[commandId] ?? DEFAULT_DEPLOYMENT_CONFIG
}

function createInitialRunState() {
  return {
    status: RUN_STATES.running,
    wallHits: 0,
    goalEntries: 0,
    resolvedRuntimeSec: null,
    atomInGoal: false,
  }
}

function createInitialMetrics() {
  return {
    runtimeSec: 0,
    timeLeftSec: WORLD_CONFIG.runTimeoutSec,
    atomSpeed: 0,
    fps: 0,
    runState: RUN_STATES.running,
    wallHits: 0,
    goalEntries: 0,
    activeEffects: 0,
  }
}

function createInitialPlacementPreview() {
  return {
    commandId: null,
    visible: false,
    x: 0,
    y: 0,
    isValid: false,
    reason: '',
  }
}

function createInitialPlacementFeedback() {
  return {
    active: false,
    isValid: false,
    message: 'Drag a commandment card into the simulation.',
  }
}

function toWorldPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect()
  const isInside =
    clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom

  if (!isInside) {
    return null
  }

  const normalizedX = (clientX - rect.left) / Math.max(1, rect.width)
  const normalizedY = (clientY - rect.top) / Math.max(1, rect.height)

  return {
    x: normalizedX * WORLD_CONFIG.width,
    y: normalizedY * WORLD_CONFIG.height,
  }
}

function validatePlacement(engine, scene, activeCommands, commandId, worldPoint) {
  if (!worldPoint) {
    return { isValid: false, reason: 'Drag over the simulation stage.' }
  }

  const commandConfig = getDeploymentConfig(commandId)
  const margin = Math.max(28, commandConfig.radius * 0.45)
  if (
    worldPoint.x < margin ||
    worldPoint.x > WORLD_CONFIG.width - margin ||
    worldPoint.y < margin ||
    worldPoint.y > WORLD_CONFIG.height - margin
  ) {
    return { isValid: false, reason: 'Too close to stage boundary.' }
  }

  const walls = Composite.allBodies(engine.world).filter((body) => body.label === 'wall')
  if (Query.point(walls, worldPoint).length > 0) {
    return { isValid: false, reason: 'Cannot place on a wall.' }
  }

  const goalDistance = Math.hypot(
    worldPoint.x - scene.goal.position.x,
    worldPoint.y - scene.goal.position.y,
  )
  if (goalDistance < scene.goal.circleRadius + commandConfig.radius * 0.45) {
    return { isValid: false, reason: 'Too close to goal zone.' }
  }

  for (const activeCommand of activeCommands) {
    const separation = Math.hypot(worldPoint.x - activeCommand.x, worldPoint.y - activeCommand.y)
    const requiredSeparation = commandConfig.radius * 0.55 + activeCommand.radius * 0.55

    if (separation < requiredSeparation) {
      return { isValid: false, reason: 'Overlaps another commandment zone.' }
    }
  }

  return { isValid: true, reason: 'Release to deploy.' }
}

function pairMatchesLabels(pair, labelOne, labelTwo) {
  const firstLabel = pair.bodyA.label
  const secondLabel = pair.bodyB.label

  return (
    (firstLabel === labelOne && secondLabel === labelTwo) ||
    (firstLabel === labelTwo && secondLabel === labelOne)
  )
}

function spawnBodies(engine) {
  const { width, height, wallThickness, atomRadius, goalRadius } = WORLD_CONFIG

  const wallOptions = {
    isStatic: true,
    restitution: 0.9,
    friction: 0.2,
    label: 'wall',
  }

  const walls = [
    Bodies.rectangle(width / 2, -wallThickness / 2, width + wallThickness * 2, wallThickness, wallOptions),
    Bodies.rectangle(width / 2, height + wallThickness / 2, width + wallThickness * 2, wallThickness, wallOptions),
    Bodies.rectangle(-wallThickness / 2, height / 2, wallThickness, height + wallThickness * 2, wallOptions),
    Bodies.rectangle(width + wallThickness / 2, height / 2, wallThickness, height + wallThickness * 2, wallOptions),
  ]

  const atom = Bodies.circle(width * 0.16, height * 0.5, atomRadius, {
    label: 'atom',
    restitution: 0.95,
    friction: 0.001,
    frictionAir: 0.002,
    density: 0.003,
  })

  const goal = Bodies.circle(width * 0.84, height * 0.5, goalRadius, {
    isStatic: true,
    isSensor: true,
    label: 'goal',
  })

  const centerBarrier = Bodies.rectangle(width / 2, height / 2, 24, height * 0.62, {
    isStatic: true,
    chamfer: { radius: 8 },
    label: 'wall',
  })

  World.add(engine.world, [...walls, atom, goal, centerBarrier])

  Body.setVelocity(atom, { x: 7.2, y: -2.8 })

  return { atom, goal, walls, centerBarrier }
}

function drawWorld(ctx, scene, viewportWidth, viewportHeight, commandLayer, nowMs) {
  const scaleX = viewportWidth / WORLD_CONFIG.width
  const scaleY = viewportHeight / WORLD_CONFIG.height

  ctx.clearRect(0, 0, viewportWidth, viewportHeight)

  const gradient = ctx.createLinearGradient(0, 0, viewportWidth, viewportHeight)
  gradient.addColorStop(0, '#050716')
  gradient.addColorStop(1, '#101d47')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, viewportWidth, viewportHeight)

  ctx.save()
  ctx.scale(scaleX, scaleY)

  ctx.strokeStyle = 'rgba(125, 151, 224, 0.14)'
  ctx.lineWidth = 1
  for (let x = 0; x <= WORLD_CONFIG.width; x += 48) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, WORLD_CONFIG.height)
    ctx.stroke()
  }
  for (let y = 0; y <= WORLD_CONFIG.height; y += 48) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(WORLD_CONFIG.width, y)
    ctx.stroke()
  }

  const { goal, atom } = scene

  ctx.beginPath()
  ctx.arc(goal.position.x, goal.position.y, goal.circleRadius + 10, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(33, 246, 182, 0.2)'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(goal.position.x, goal.position.y, goal.circleRadius, 0, Math.PI * 2)
  ctx.fillStyle = PALETTE.goal
  ctx.fill()

  const bodies = Composite.allBodies(scene.engine.world)
  for (const body of bodies) {
    if (body.label !== 'wall') {
      continue
    }

    const vertices = body.vertices
    ctx.beginPath()
    ctx.moveTo(vertices[0].x, vertices[0].y)
    for (let i = 1; i < vertices.length; i += 1) {
      ctx.lineTo(vertices[i].x, vertices[i].y)
    }
    ctx.closePath()
    ctx.fillStyle = PALETTE.wall
    ctx.fill()
  }

  for (const command of commandLayer.activeCommands) {
    const totalDurationMs = Math.max(1, command.expiresAt - command.createdAt)
    const lifeRatio = Math.max(0, Math.min(1, (command.expiresAt - nowMs) / totalDurationMs))
    const pulse = 0.84 + 0.16 * Math.sin((nowMs - command.createdAt) / 140)

    ctx.beginPath()
    ctx.arc(command.x, command.y, command.radius * pulse, 0, Math.PI * 2)
    ctx.fillStyle = command.fillColor
    ctx.fill()

    ctx.beginPath()
    ctx.arc(command.x, command.y, Math.max(8, command.radius * 0.16), 0, Math.PI * 2)
    ctx.fillStyle = command.coreColor
    ctx.fill()

    ctx.beginPath()
    ctx.arc(command.x, command.y, command.radius * lifeRatio, 0, Math.PI * 2)
    ctx.strokeStyle = command.strokeColor
    ctx.lineWidth = 2
    ctx.stroke()
  }

  if (commandLayer.preview.visible) {
    const previewColor = commandLayer.preview.isValid ? 'rgba(33, 246, 182, 0.96)' : 'rgba(255, 133, 158, 0.95)'
    const previewFill = commandLayer.preview.isValid ? 'rgba(33, 246, 182, 0.16)' : 'rgba(255, 133, 158, 0.16)'
    const previewConfig = getDeploymentConfig(commandLayer.preview.commandId)

    ctx.beginPath()
    ctx.arc(commandLayer.preview.x, commandLayer.preview.y, previewConfig.radius, 0, Math.PI * 2)
    ctx.fillStyle = previewFill
    ctx.fill()

    ctx.setLineDash([8, 6])
    ctx.beginPath()
    ctx.arc(commandLayer.preview.x, commandLayer.preview.y, previewConfig.radius, 0, Math.PI * 2)
    ctx.strokeStyle = previewColor
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.setLineDash([])
  }

  const speed = Math.hypot(atom.velocity.x, atom.velocity.y)

  ctx.beginPath()
  ctx.arc(atom.position.x, atom.position.y, atom.circleRadius + Math.min(speed * 0.95, 12), 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(114, 232, 255, 0.35)'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(atom.position.x, atom.position.y, atom.circleRadius, 0, Math.PI * 2)
  ctx.fillStyle = PALETTE.atom
  ctx.fill()

  ctx.restore()
}

export function useMatterScene() {
  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const runnerRef = useRef(null)
  const sceneRef = useRef(null)
  const startTimeRef = useRef(0)
  const commandInstancesRef = useRef([])
  const placementPreviewRef = useRef(createInitialPlacementPreview())
  const commandInstanceIdRef = useRef(1)
  const runStateRef = useRef(createInitialRunState())
  const [metrics, setMetrics] = useState(() => createInitialMetrics())
  const [placementFeedback, setPlacementFeedback] = useState(() => createInitialPlacementFeedback())

  const updatePlacementFeedback = useCallback((nextFeedback) => {
    setPlacementFeedback((previousFeedback) => {
      if (
        previousFeedback.active === nextFeedback.active &&
        previousFeedback.isValid === nextFeedback.isValid &&
        previousFeedback.message === nextFeedback.message
      ) {
        return previousFeedback
      }

      return nextFeedback
    })
  }, [])

  const resetRunState = useCallback(() => {
    runStateRef.current = createInitialRunState()
  }, [])

  const resolveRunState = useCallback((nextState, nowMs = performance.now()) => {
    const currentRunState = runStateRef.current
    if (currentRunState.status !== RUN_STATES.running) {
      return
    }

    currentRunState.status = nextState
    currentRunState.resolvedRuntimeSec = (nowMs - startTimeRef.current) / 1000
  }, [])

  const resetWorld = useCallback(() => {
    const engine = engineRef.current
    if (!engine) {
      return
    }

    Composite.clear(engine.world, false, true)
    sceneRef.current = spawnBodies(engine)
    sceneRef.current.engine = engine
    startTimeRef.current = performance.now()
    commandInstancesRef.current = []
    commandInstanceIdRef.current = 1
    placementPreviewRef.current = createInitialPlacementPreview()
    resetRunState()
    setMetrics(createInitialMetrics())
    updatePlacementFeedback(createInitialPlacementFeedback())
  }, [resetRunState, updatePlacementFeedback])

  const beginPlacementDrag = useCallback(
    (commandId) => {
      placementPreviewRef.current = {
        ...createInitialPlacementPreview(),
        commandId,
      }
      updatePlacementFeedback({
        active: true,
        isValid: false,
        message: 'Drag over the simulation stage.',
      })
    },
    [updatePlacementFeedback],
  )

  const clearPlacementDrag = useCallback(() => {
    placementPreviewRef.current = createInitialPlacementPreview()
    updatePlacementFeedback(createInitialPlacementFeedback())
  }, [updatePlacementFeedback])

  const updatePlacementDrag = useCallback(
    (clientX, clientY) => {
      const canvas = canvasRef.current
      const engine = engineRef.current
      const scene = sceneRef.current
      const preview = placementPreviewRef.current

      if (!canvas || !engine || !scene || !preview.commandId) {
        return
      }

      const worldPoint = toWorldPoint(canvas, clientX, clientY)
      const validation = validatePlacement(
        engine,
        scene,
        commandInstancesRef.current,
        preview.commandId,
        worldPoint,
      )

      placementPreviewRef.current = {
        commandId: preview.commandId,
        visible: Boolean(worldPoint),
        x: worldPoint?.x ?? 0,
        y: worldPoint?.y ?? 0,
        isValid: validation.isValid,
        reason: validation.reason,
      }

      updatePlacementFeedback({
        active: true,
        isValid: validation.isValid,
        message: validation.reason,
      })
    },
    [updatePlacementFeedback],
  )

  const deployPlacement = useCallback(
    (commandId, clientX, clientY) => {
      const canvas = canvasRef.current
      const engine = engineRef.current
      const scene = sceneRef.current

      if (!canvas || !engine || !scene) {
        return { ok: false, reason: 'Scene is not ready.' }
      }

      if (runStateRef.current.status !== RUN_STATES.running) {
        return { ok: false, reason: 'Run is not active.' }
      }

      const worldPoint = toWorldPoint(canvas, clientX, clientY)
      const validation = validatePlacement(
        engine,
        scene,
        commandInstancesRef.current,
        commandId,
        worldPoint,
      )

      if (!validation.isValid || !worldPoint) {
        placementPreviewRef.current = {
          commandId,
          visible: Boolean(worldPoint),
          x: worldPoint?.x ?? 0,
          y: worldPoint?.y ?? 0,
          isValid: false,
          reason: validation.reason,
        }
        updatePlacementFeedback({
          active: true,
          isValid: false,
          message: validation.reason,
        })
        return { ok: false, reason: validation.reason }
      }

      const commandConfig = getDeploymentConfig(commandId)
      const nowMs = performance.now()
      const commandInstance = {
        instanceId: commandInstanceIdRef.current,
        commandId,
        x: worldPoint.x,
        y: worldPoint.y,
        createdAt: nowMs,
        expiresAt: nowMs + commandConfig.durationMs,
        radius: commandConfig.radius,
        effectType: commandConfig.effectType,
        forceSign: commandConfig.forceSign,
        strength: commandConfig.strength,
        fillColor: commandConfig.fillColor,
        strokeColor: commandConfig.strokeColor,
        coreColor: commandConfig.coreColor,
      }

      commandInstanceIdRef.current += 1
      commandInstancesRef.current = [...commandInstancesRef.current, commandInstance]
      placementPreviewRef.current = createInitialPlacementPreview()
      updatePlacementFeedback({
        active: false,
        isValid: true,
        message: 'Commandment deployed.',
      })
      return { ok: true }
    },
    [updatePlacementFeedback],
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return undefined
    }

    const context = canvas.getContext('2d')
    if (!context) {
      return undefined
    }

    const engine = Engine.create({
      gravity: WORLD_CONFIG.gravity,
    })
    const runner = Runner.create({ isFixed: true, delta: 1000 / 60 })
    engineRef.current = engine
    runnerRef.current = runner

    sceneRef.current = spawnBodies(engine)
    sceneRef.current.engine = engine
    startTimeRef.current = performance.now()
    resetRunState()

    const handleCollisionStart = (event) => {
      const currentRunState = runStateRef.current

      for (const pair of event.pairs) {
        if (pairMatchesLabels(pair, 'atom', 'wall')) {
          currentRunState.wallHits += 1
          continue
        }

        if (pairMatchesLabels(pair, 'atom', 'goal')) {
          currentRunState.goalEntries += 1
          currentRunState.atomInGoal = true
          resolveRunState(RUN_STATES.won)
        }
      }
    }

    const handleCollisionActive = (event) => {
      for (const pair of event.pairs) {
        if (!pairMatchesLabels(pair, 'atom', 'goal')) {
          continue
        }

        runStateRef.current.atomInGoal = true
        resolveRunState(RUN_STATES.won)
        break
      }
    }

    const handleCollisionEnd = (event) => {
      for (const pair of event.pairs) {
        if (!pairMatchesLabels(pair, 'atom', 'goal')) {
          continue
        }

        runStateRef.current.atomInGoal = false
        break
      }
    }

    Events.on(engine, 'collisionStart', handleCollisionStart)
    Events.on(engine, 'collisionActive', handleCollisionActive)
    Events.on(engine, 'collisionEnd', handleCollisionEnd)

    // Phase 0 ownership contract:
    // 1) Matter.Runner owns fixed-step physics updates.
    // 2) requestAnimationFrame owns drawing and sampled HUD telemetry.
    // 3) React reads sampled state only; imperative world mutation goes through resetWorld.
    Runner.run(runner, engine)

    let frameHandle = 0
    let lastFrameTime = performance.now()
    let lastSampleTime = lastFrameTime

    const animate = (now) => {
      const currentScene = sceneRef.current
      if (!currentScene) {
        frameHandle = requestAnimationFrame(animate)
        return
      }

      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      const targetWidth = Math.max(1, Math.floor(rect.width * dpr))
      const targetHeight = Math.max(1, Math.floor(rect.height * dpr))

      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth
        canvas.height = targetHeight
      }

      const nextCommandInstances = []
      for (const command of commandInstancesRef.current) {
        if (now >= command.expiresAt) {
          continue
        }

        if (
          runStateRef.current.status === RUN_STATES.running &&
          command.effectType === 'radial_force'
        ) {
          const atom = currentScene.atom
          const deltaX = command.x - atom.position.x
          const deltaY = command.y - atom.position.y
          const distance = Math.hypot(deltaX, deltaY)

          if (distance > 2 && distance < command.radius) {
            const forceMagnitude = command.strength * (1 - distance / command.radius)
            const normalizedX = deltaX / distance
            const normalizedY = deltaY / distance
            Body.applyForce(atom, atom.position, {
              x: normalizedX * forceMagnitude * command.forceSign,
              y: normalizedY * forceMagnitude * command.forceSign,
            })
          }
        }

        nextCommandInstances.push(command)
      }
      commandInstancesRef.current = nextCommandInstances

      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawWorld(
        context,
        currentScene,
        rect.width,
        rect.height,
        {
          activeCommands: commandInstancesRef.current,
          preview: placementPreviewRef.current,
        },
        now,
      )

      const elapsedFrameMs = Math.max(1, now - lastFrameTime)
      const fps = 1000 / elapsedFrameMs
      lastFrameTime = now

      if (now - lastSampleTime >= WORLD_CONFIG.reactSampleMs) {
        const atom = currentScene.atom
        const elapsedSec = (now - startTimeRef.current) / 1000

        if (
          runStateRef.current.status === RUN_STATES.running &&
          elapsedSec >= WORLD_CONFIG.runTimeoutSec
        ) {
          resolveRunState(RUN_STATES.failed, now)
        }

        const currentRunState = runStateRef.current
        const displayedRuntimeSec =
          currentRunState.status === RUN_STATES.running
            ? elapsedSec
            : currentRunState.resolvedRuntimeSec ?? elapsedSec

        setMetrics({
          runtimeSec: displayedRuntimeSec,
          timeLeftSec: Math.max(0, WORLD_CONFIG.runTimeoutSec - displayedRuntimeSec),
          atomSpeed: Math.hypot(atom.velocity.x, atom.velocity.y),
          fps,
          runState: currentRunState.status,
          wallHits: currentRunState.wallHits,
          goalEntries: currentRunState.goalEntries,
          activeEffects: commandInstancesRef.current.length,
        })
        lastSampleTime = now
      }

      frameHandle = requestAnimationFrame(animate)
    }

    frameHandle = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frameHandle)
      Events.off(engine, 'collisionStart', handleCollisionStart)
      Events.off(engine, 'collisionActive', handleCollisionActive)
      Events.off(engine, 'collisionEnd', handleCollisionEnd)
      Runner.stop(runner)

      if (engineRef.current) {
        Composite.clear(engineRef.current.world, false, true)
        Engine.clear(engineRef.current)
      }

      runnerRef.current = null
      engineRef.current = null
      sceneRef.current = null
    }
  }, [resetRunState, resolveRunState])

  return {
    beginPlacementDrag,
    canvasRef,
    clearPlacementDrag,
    deployPlacement,
    metrics,
    placementFeedback,
    resetWorld,
    updatePlacementDrag,
  }
}

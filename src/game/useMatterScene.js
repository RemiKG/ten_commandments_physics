import { useCallback, useEffect, useRef, useState } from 'react'
import Matter from 'matter-js'
import { PALETTE, WORLD_CONFIG } from './constants'

const { Bodies, Body, Composite, Engine, Events, Runner, World } = Matter

const RUN_STATES = {
  running: 'running',
  won: 'won',
  failed: 'failed',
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
  }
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

function drawWorld(ctx, scene, viewportWidth, viewportHeight) {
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
  const runStateRef = useRef(createInitialRunState())
  const [metrics, setMetrics] = useState(() => createInitialMetrics())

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
    resetRunState()
    setMetrics(createInitialMetrics())
  }, [resetRunState])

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

      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawWorld(context, currentScene, rect.width, rect.height)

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
    canvasRef,
    metrics,
    resetWorld,
  }
}

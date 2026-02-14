import Matter from 'matter-js'
import { WORLD_CONFIG } from '../constants'

const { Body, Bodies, World } = Matter

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function createBaseZoneEffect({
  radius,
  durationMs,
  cost,
  fillColor,
  strokeColor,
  coreColor,
  effectType = 'zone',
}) {
  return {
    cost,
    placement: {
      radius,
      durationMs,
    },
    apply({ commandId, nowMs, position }) {
      return {
        commandId,
        createdAt: nowMs,
        expiresAt: nowMs + durationMs,
        x: position.x,
        y: position.y,
        radius,
        effectType,
        fillColor,
        strokeColor,
        coreColor,
      }
    },
    update(instance) {
      return instance
    },
    cleanup() {},
    visualize(instance) {
      return {
        fillColor: instance.fillColor,
        strokeColor: instance.strokeColor,
        coreColor: instance.coreColor,
      }
    },
  }
}

function createRadialForceEffect({
  radius,
  durationMs,
  cost,
  fillColor,
  strokeColor,
  coreColor,
  strength,
  forceSign,
}) {
  const baseZoneEffect = createBaseZoneEffect({
    radius,
    durationMs,
    cost,
    fillColor,
    strokeColor,
    coreColor,
    effectType: 'radial_force',
  })

  return {
    ...baseZoneEffect,
    apply(context) {
      const baseInstance = baseZoneEffect.apply(context)
      return {
        ...baseInstance,
        strength,
        forceSign,
      }
    },
    update(instance, { scene, runState }) {
      if (runState !== 'running') {
        return instance
      }

      const atom = scene.atom
      const deltaX = instance.x - atom.position.x
      const deltaY = instance.y - atom.position.y
      const distance = Math.hypot(deltaX, deltaY)

      if (distance > 2 && distance < instance.radius) {
        const forceMagnitude = instance.strength * (1 - distance / instance.radius)
        const normalizedX = deltaX / distance
        const normalizedY = deltaY / distance
        Body.applyForce(atom, atom.position, {
          x: normalizedX * forceMagnitude * instance.forceSign,
          y: normalizedY * forceMagnitude * instance.forceSign,
        })
      }

      return instance
    },
  }
}

function createVelocityBoostEffect({
  radius,
  durationMs,
  cost,
  fillColor,
  strokeColor,
  coreColor,
  boostStrength,
}) {
  const baseZoneEffect = createBaseZoneEffect({
    radius,
    durationMs,
    cost,
    fillColor,
    strokeColor,
    coreColor,
    effectType: 'velocity_boost',
  })

  return {
    ...baseZoneEffect,
    update(instance, { scene, runState }) {
      if (runState !== 'running') {
        return instance
      }

      const atom = scene.atom
      const deltaX = instance.x - atom.position.x
      const deltaY = instance.y - atom.position.y
      const distance = Math.hypot(deltaX, deltaY)
      if (distance >= instance.radius) {
        return instance
      }

      const currentSpeed = Math.hypot(atom.velocity.x, atom.velocity.y)
      const hasDirection = currentSpeed > 0.15
      const baseDirectionX = hasDirection ? atom.velocity.x / currentSpeed : deltaX / Math.max(distance, 1)
      const baseDirectionY = hasDirection ? atom.velocity.y / currentSpeed : deltaY / Math.max(distance, 1)
      const boostMagnitude = boostStrength * (1 - distance / instance.radius)

      Body.applyForce(atom, atom.position, {
        x: baseDirectionX * boostMagnitude,
        y: baseDirectionY * boostMagnitude,
      })

      return instance
    },
  }
}

function createVelocityDampenEffect({
  radius,
  durationMs,
  cost,
  fillColor,
  strokeColor,
  coreColor,
  dampStrength,
  effectType,
}) {
  const baseZoneEffect = createBaseZoneEffect({
    radius,
    durationMs,
    cost,
    fillColor,
    strokeColor,
    coreColor,
    effectType,
  })

  return {
    ...baseZoneEffect,
    update(instance, { scene, runState }) {
      if (runState !== 'running') {
        return instance
      }

      const atom = scene.atom
      const deltaX = instance.x - atom.position.x
      const deltaY = instance.y - atom.position.y
      const distance = Math.hypot(deltaX, deltaY)
      if (distance >= instance.radius) {
        return instance
      }

      const dampRatio = dampStrength * (1 - distance / instance.radius)
      const dampFactor = Math.max(0.72, 1 - dampRatio)
      Body.setVelocity(atom, {
        x: atom.velocity.x * dampFactor,
        y: atom.velocity.y * dampFactor,
      })

      return instance
    },
  }
}

function createQuantumTunnelEffect({ radius, durationMs, cost, fillColor, strokeColor, coreColor }) {
  const baseZoneEffect = createBaseZoneEffect({
    radius,
    durationMs,
    cost,
    fillColor,
    strokeColor,
    coreColor,
    effectType: 'quantum_tunnel',
  })

  return {
    ...baseZoneEffect,
    apply({ commandId, nowMs, position, scene }) {
      const baseInstance = baseZoneEffect.apply({
        commandId,
        nowMs,
        position,
        scene,
      })

      const portalOffsetX = position.x < WORLD_CONFIG.width / 2 ? 220 : -220
      const portalOffsetY = position.y < WORLD_CONFIG.height / 2 ? 120 : -120

      return {
        ...baseInstance,
        secondaryPortal: {
          x: clamp(position.x + portalOffsetX, 80, WORLD_CONFIG.width - 80),
          y: clamp(position.y + portalOffsetY, 72, WORLD_CONFIG.height - 72),
        },
        teleportCooldownUntil: 0,
      }
    },
    update(instance, { scene, nowMs, runState }) {
      if (runState !== 'running') {
        return instance
      }

      const atom = scene.atom
      const activationRadius = instance.radius * 0.34
      if (nowMs < instance.teleportCooldownUntil) {
        return instance
      }

      const firstPortalDistance = Math.hypot(atom.position.x - instance.x, atom.position.y - instance.y)
      const secondPortalDistance = Math.hypot(
        atom.position.x - instance.secondaryPortal.x,
        atom.position.y - instance.secondaryPortal.y,
      )

      if (firstPortalDistance < activationRadius) {
        Body.setPosition(atom, instance.secondaryPortal)
        return {
          ...instance,
          teleportCooldownUntil: nowMs + 420,
        }
      }

      if (secondPortalDistance < activationRadius) {
        Body.setPosition(atom, { x: instance.x, y: instance.y })
        return {
          ...instance,
          teleportCooldownUntil: nowMs + 420,
        }
      }

      return instance
    },
    visualize(instance) {
      const baseVisual = baseZoneEffect.visualize(instance)
      return {
        ...baseVisual,
        extraZones: [
          {
            x: instance.secondaryPortal.x,
            y: instance.secondaryPortal.y,
            radius: instance.radius,
            fillColor: baseVisual.fillColor,
            strokeColor: baseVisual.strokeColor,
            coreColor: baseVisual.coreColor,
          },
        ],
      }
    },
  }
}

function createSuperpositionEffect({ radius, durationMs, cost, fillColor, strokeColor, coreColor }) {
  const baseZoneEffect = createBaseZoneEffect({
    radius,
    durationMs,
    cost,
    fillColor,
    strokeColor,
    coreColor,
    effectType: 'superposition',
  })

  return {
    ...baseZoneEffect,
    apply({ commandId, nowMs, position, scene }) {
      const baseInstance = baseZoneEffect.apply({
        commandId,
        nowMs,
        position,
        scene,
      })

      const clone = Bodies.circle(
        scene.atom.position.x + 20,
        scene.atom.position.y - 16,
        scene.atom.circleRadius * 0.78,
        {
          label: 'atom_clone',
          restitution: 0.94,
          friction: 0.001,
          frictionAir: 0.003,
          density: 0.0022,
        },
      )
      Body.setVelocity(clone, {
        x: scene.atom.velocity.x * 0.92,
        y: scene.atom.velocity.y * 1.04,
      })
      World.add(scene.engine.world, clone)

      return {
        ...baseInstance,
        cloneBody: clone,
      }
    },
    update(instance, { scene, runState }) {
      if (runState !== 'running' || !instance.cloneBody) {
        return instance
      }

      const clone = instance.cloneBody
      const atom = scene.atom
      const deltaX = atom.position.x - clone.position.x
      const deltaY = atom.position.y - clone.position.y
      const distance = Math.hypot(deltaX, deltaY)

      if (distance > 1) {
        Body.applyForce(clone, clone.position, {
          x: (deltaX / distance) * 0.000015,
          y: (deltaY / distance) * 0.000015,
        })
      }

      return instance
    },
    cleanup(instance, { scene }) {
      if (instance.cloneBody && scene?.engine?.world) {
        World.remove(scene.engine.world, instance.cloneBody)
      }
    },
  }
}

function createDarkMatterEffect({ radius, durationMs, cost, fillColor, strokeColor, coreColor }) {
  const baseZoneEffect = createBaseZoneEffect({
    radius,
    durationMs,
    cost,
    fillColor,
    strokeColor,
    coreColor,
    effectType: 'dark_matter',
  })

  return {
    ...baseZoneEffect,
    apply(context) {
      const baseInstance = baseZoneEffect.apply(context)
      return {
        ...baseInstance,
        nextBounceAllowedAt: context.nowMs,
      }
    },
    update(instance, { scene, nowMs, runState }) {
      if (runState !== 'running' || nowMs < instance.nextBounceAllowedAt) {
        return instance
      }

      const atom = scene.atom
      const deltaX = atom.position.x - instance.x
      const deltaY = atom.position.y - instance.y
      const distance = Math.hypot(deltaX, deltaY)
      const triggerRadius = instance.radius * 0.5

      if (distance < triggerRadius) {
        const normalizedX = deltaX / Math.max(1, distance)
        const normalizedY = deltaY / Math.max(1, distance)
        Body.applyForce(atom, atom.position, {
          x: normalizedX * 0.00045,
          y: normalizedY * 0.00045,
        })

        return {
          ...instance,
          nextBounceAllowedAt: nowMs + 520,
        }
      }

      return instance
    },
    visualize() {
      return {
        fillColor: 'rgba(111, 111, 163, 0.08)',
        strokeColor: 'rgba(152, 152, 210, 0.52)',
        coreColor: 'rgba(188, 188, 229, 0.42)',
      }
    },
  }
}

function createObserverWallEffect({ radius, durationMs, cost, fillColor, strokeColor, coreColor }) {
  const baseZoneEffect = createBaseZoneEffect({
    radius,
    durationMs,
    cost,
    fillColor,
    strokeColor,
    coreColor,
    effectType: 'observer',
  })

  return {
    ...baseZoneEffect,
    apply({ commandId, nowMs, position, scene }) {
      const baseInstance = baseZoneEffect.apply({
        commandId,
        nowMs,
        position,
        scene,
      })
      const tilt = Math.sin((position.x + position.y) * 0.01) * 0.34
      const observerWall = Bodies.rectangle(position.x, position.y, 132, 14, {
        isStatic: true,
        label: 'wall',
        angle: tilt,
        chamfer: { radius: 5 },
      })
      World.add(scene.engine.world, observerWall)

      return {
        ...baseInstance,
        observerWall,
      }
    },
    cleanup(instance, { scene }) {
      if (instance.observerWall && scene?.engine?.world) {
        World.remove(scene.engine.world, instance.observerWall)
      }
    },
  }
}

const noopEffect = createBaseZoneEffect({
  radius: 84,
  durationMs: 3600,
  cost: 1,
  fillColor: 'rgba(255, 209, 102, 0.16)',
  strokeColor: '#ffd166',
  coreColor: 'rgba(255, 234, 183, 0.9)',
})

const effectRegistry = {
  singularity: createRadialForceEffect({
    radius: 108,
    durationMs: 4600,
    cost: 1,
    strength: 0.000055,
    forceSign: 1,
    fillColor: 'rgba(171, 109, 255, 0.18)',
    strokeColor: '#c79bff',
    coreColor: 'rgba(226, 196, 255, 0.92)',
  }),
  repulsor: createRadialForceEffect({
    radius: 108,
    durationMs: 4600,
    cost: 1,
    strength: 0.00006,
    forceSign: -1,
    fillColor: 'rgba(79, 224, 255, 0.18)',
    strokeColor: '#7ff0ff',
    coreColor: 'rgba(197, 251, 255, 0.92)',
  }),
  maxwells_demon: createVelocityBoostEffect({
    radius: 94,
    durationMs: 3200,
    cost: 1,
    boostStrength: 0.00008,
    fillColor: 'rgba(255, 190, 107, 0.16)',
    strokeColor: '#ffc86f',
    coreColor: 'rgba(255, 219, 170, 0.92)',
  }),
  absolute_zero: createVelocityDampenEffect({
    radius: 100,
    durationMs: 3500,
    cost: 1,
    dampStrength: 0.34,
    effectType: 'freeze_zone',
    fillColor: 'rgba(157, 214, 255, 0.14)',
    strokeColor: '#9fe2ff',
    coreColor: 'rgba(210, 240, 255, 0.9)',
  }),
  quantum_tunnel: createQuantumTunnelEffect({
    radius: 86,
    durationMs: 3200,
    cost: 1,
    fillColor: 'rgba(138, 255, 197, 0.14)',
    strokeColor: '#8affc5',
    coreColor: 'rgba(200, 255, 227, 0.88)',
  }),
  superposition: createSuperpositionEffect({
    radius: 88,
    durationMs: 3200,
    cost: 1,
    fillColor: 'rgba(255, 133, 204, 0.14)',
    strokeColor: '#ff9ad4',
    coreColor: 'rgba(255, 207, 235, 0.9)',
  }),
  dark_matter: createDarkMatterEffect({
    radius: 90,
    durationMs: 3400,
    cost: 1,
    fillColor: 'rgba(111, 111, 163, 0.2)',
    strokeColor: '#9898d2',
    coreColor: 'rgba(188, 188, 229, 0.84)',
  }),
  time_dilation: createVelocityDampenEffect({
    radius: 96,
    durationMs: 3600,
    cost: 1,
    dampStrength: 0.2,
    effectType: 'time_dilation',
    fillColor: 'rgba(80, 255, 222, 0.14)',
    strokeColor: '#79f6df',
    coreColor: 'rgba(184, 255, 239, 0.9)',
  }),
  strong_force: createRadialForceEffect({
    radius: 82,
    durationMs: 3200,
    cost: 1,
    strength: 0.00009,
    forceSign: 1,
    fillColor: 'rgba(255, 123, 123, 0.14)',
    strokeColor: '#ff9c9c',
    coreColor: 'rgba(255, 207, 207, 0.9)',
  }),
  observer: createObserverWallEffect({
    radius: 84,
    durationMs: 3200,
    cost: 1,
    fillColor: 'rgba(255, 237, 175, 0.15)',
    strokeColor: '#ffe596',
    coreColor: 'rgba(255, 246, 214, 0.9)',
  }),
}

export function getCommandmentEffect(commandId) {
  return effectRegistry[commandId] ?? noopEffect
}

export function getCommandmentCost(commandId) {
  return getCommandmentEffect(commandId).cost
}

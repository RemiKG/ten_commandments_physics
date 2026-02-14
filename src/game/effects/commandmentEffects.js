import Matter from 'matter-js'

const { Body } = Matter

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
  quantum_tunnel: createBaseZoneEffect({
    radius: 86,
    durationMs: 3200,
    cost: 1,
    fillColor: 'rgba(138, 255, 197, 0.14)',
    strokeColor: '#8affc5',
    coreColor: 'rgba(200, 255, 227, 0.88)',
  }),
  superposition: createBaseZoneEffect({
    radius: 88,
    durationMs: 3200,
    cost: 1,
    fillColor: 'rgba(255, 133, 204, 0.14)',
    strokeColor: '#ff9ad4',
    coreColor: 'rgba(255, 207, 235, 0.9)',
  }),
  dark_matter: createBaseZoneEffect({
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
  observer: createBaseZoneEffect({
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

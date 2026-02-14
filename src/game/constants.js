function resolveRunTimeoutSec() {
  if (typeof window === 'undefined') {
    return 20
  }

  const queryValue = Number(new URLSearchParams(window.location.search).get('timeoutSec'))
  if (Number.isFinite(queryValue) && queryValue >= 3 && queryValue <= 120) {
    return queryValue
  }

  return 20
}

export const WORLD_CONFIG = {
  width: 960,
  height: 540,
  wallThickness: 40,
  atomRadius: 14,
  goalRadius: 28,
  gravity: { x: 0, y: 0 },
  reactSampleMs: 100,
  runTimeoutSec: resolveRunTimeoutSec(),
}

export const PALETTE = {
  surface: '#090b1d',
  panel: '#111631',
  panelAlt: '#1b2250',
  accent: '#38d9ff',
  accentWarm: '#ffd166',
  text: '#e8f1ff',
  textMuted: '#9db4dc',
  wall: '#32406f',
  goal: '#21f6b6',
  atom: '#72e8ff',
}

export const COMMANDMENTS = [
  { id: 'singularity', code: '01', name: 'Singularity', effect: 'Gravity pull', ammo: 3 },
  { id: 'repulsor', code: '02', name: 'Repulsor', effect: 'Gravity push', ammo: 3 },
  { id: 'maxwells_demon', code: '03', name: "Maxwell's Demon", effect: 'Speed boost', ammo: 3 },
  { id: 'absolute_zero', code: '04', name: 'Absolute Zero', effect: 'Slow / freeze', ammo: 3 },
  { id: 'quantum_tunnel', code: '05', name: 'Quantum Tunnel', effect: 'Portal pair', ammo: 2 },
  { id: 'superposition', code: '06', name: 'Superposition', effect: 'Split atom', ammo: 2 },
  { id: 'dark_matter', code: '07', name: 'Dark Matter', effect: 'Hidden bounce pad', ammo: 2 },
  { id: 'time_dilation', code: '08', name: 'Time Dilation', effect: 'Local slow zone', ammo: 2 },
  { id: 'strong_force', code: '09', name: 'Strong Force', effect: 'Magnetic rail', ammo: 2 },
  { id: 'observer', code: '10', name: 'The Observer', effect: 'Solidify walls', ammo: 1 },
]

export function createInitialAmmoState() {
  return COMMANDMENTS.reduce((accumulator, commandment) => {
    accumulator[commandment.id] = commandment.ammo
    return accumulator
  }, {})
}

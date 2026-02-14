# Implementation Plan: The 10 Commandments

## Phase 0 - Project Foundation
- Initialize Vite + React app structure and baseline tooling.
- Add Matter.js and create a minimal game shell layout:
  - left commandment sidebar
  - central simulation canvas
  - top HUD (ammo, timer/state, restart)
- Define shared constants for world scale, visual palette, and commandment ids.
- Establish frame loop ownership (Matter runner + React render synchronization contract).

## Phase 1 - Core Simulation Spine
- Create Matter world with:
  - maze boundaries/walls
  - hydrogen player body
  - goal zone sensor
- Implement deterministic level bootstrap + reset flow.
- Add collision event pipeline (enter/stay/exit handlers).
- Implement win/fail state detection without stopping rendering pipeline.

## Phase 2 - Real-Time Commandment Deployment System
- Build drag-and-drop interaction from sidebar to world coordinates while simulation is running.
- Implement command instance lifecycle:
  - place -> activate -> expire/consume
  - ammo decrement and lockout when empty
- Add placement rules and live feedback (valid/invalid indicators).
- Ensure zero modal interruptions (no pause, no planning phase).

## Phase 3 - Implement the 10 Commandment Mechanics
- Implement each mechanic as a modular effect unit with clear API:
  - `apply`, `update`, `cleanup`, `visualize`, `cost`
- Deliver first-pass gameplay behavior for all ten:
  1. Singularity (pull field)
  2. Repulsor (push field)
  3. Maxwell's Demon (speed boost)
  4. Absolute Zero (slow/freeze)
  5. Quantum Tunnel (paired portals)
  6. Superposition (temporary split bodies)
  7. Dark Matter (invisible bounce pad)
  8. Time Dilation (local slow zone)
  9. Strong Force (rail/lock attractor)
  10. The Observer (state-collapse wall solidifier)
- Normalize balancing knobs (radius, force, duration, cooldown, ammo cost).

## Phase 4 - Juice Pass (Primary Hackathon Differentiator)
- Establish strong visual direction:
  - cinematic background gradients and depth layers
  - high-contrast VFX for each commandment
  - readable neon/particle trails for atom motion
- Add impactful motion language:
  - spawn bursts, shockwaves, lensing distortion, brief screen shake
  - hit flashes and streaks tied to velocity/force magnitude
- Build viewer clarity overlays:
  - icon pulse on use
  - floating labels for active effects
  - combo callouts for chained commandment plays
- Prioritize frame stability while maximizing perceived intensity.

## Phase 5 - Game Feel, Balance, and Viral Loop
- Tune ammo counts to encourage improvisation and dramatic recoveries.
- Adjust maze/goal layouts for short, replayable, high-clutch runs.
- Add fast restart and seeded challenge variants.
- Add "moment generator" beats:
  - near-miss boosts
  - split-path tension
  - portal comeback opportunities

## Phase 6 - UX, Audio, and Presentation
- Add responsive HUD with explicit ammo state per commandment.
- Add layered SFX hooks (placement, force surge, collision, success).
- Add lightweight soundtrack/intensity modulation based on run state.
- Polish onboarding micro-copy so rules are understood in seconds.

## Phase 7 - Stability and Ship Readiness
- Performance profiling and bottleneck fixes (physics steps, particles, re-renders).
- Cross-browser verification for modern Chromium/Firefox.
- Final bug sweep for commandment interactions and reset edge cases.
- Prepare record-ready demo scene for YouTube Short capture.

## Phase 8 - Stretch (Only if Time Remains)
- Replay ghost path or instant highlight export markers.
- Alternate visual themes per level seed.
- Score/challenge mode with leaderboard-ready run metadata.

## Progress Log

### 2026-02-14 - Phase 0 Status: Started, Core Items Implemented
- Completed:
  - Vite + React project scaffolded in repo root with baseline scripts/tooling.
  - Matter.js dependency installed and wired into a live simulation hook.
  - Minimal shell layout implemented:
    - left commandment sidebar
    - central simulation canvas
    - top HUD (ammo, runtime, speed, FPS, restart)
  - Shared constants implemented for:
    - world scale/config
    - commandment ids/names/ammo/effects
    - visual palette
  - Frame loop contract established in code:
    - Matter Runner owns physics stepping
    - `requestAnimationFrame` owns drawing and sampled telemetry updates to React
- Verification:
  - `npm run lint` passes.
  - `npm run build` passes.
- Remaining inside Phase 0:
  - team-level tuning of baseline defaults (naming, styling tokens, and shell ergonomics) before locking.

### 2026-02-14 - Phase 0 Status: Completed, Handoff Ready
- Phase 0 close-out decision:
  - accepted current naming, styling tokens, and shell ergonomics as the locked baseline for this hackathon iteration so Phase 1 can proceed without churn.
- Verification re-run:
  - `npm run lint` passes.
  - `npm run build` passes.
- Phase exit criteria:
  - all Phase 0 checklist items are complete for this milestone.
- Next active phase:
  - Phase 1 - Core Simulation Spine.
  - immediate focus: collision event pipeline and win/fail state detection on top of the existing world bootstrap/reset path.

### 2026-02-14 - Phase 1 Status: In Progress, Spine Midpoint Logged
- Completed so far in this phase:
  - world setup includes maze boundaries/walls, hydrogen player body, and goal sensor in active simulation.
  - deterministic bootstrap/reset path is in place via shared spawn flow and restart hook.
- Remaining to reach Phase 1 completion:
  - implement collision event pipeline (`collisionStart`, `collisionActive`, `collisionEnd`) with label-based routing.
  - implement win/fail state detection that updates HUD state while the render + physics loops stay active.
  - define and wire fail condition policy (timeout and/or invalid-state detection) into reset-safe state flow.
- Phase 1 exit checklist:
  - collision handlers fire consistently for atom-wall and atom-goal interactions.
  - win/fail outcomes surface clearly without pausing the real-time simulation.
  - `npm run lint` passes.
  - `npm run build` passes.
- Immediate next focus:
  - wire collision events first, then layer run-state transitions and HUD messaging.

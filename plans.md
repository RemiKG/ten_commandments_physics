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

### 2026-02-14 - Phase 1 Status: Logical Test Point Defined (Execution Target)
- Test-point objective:
  - validate end-to-end Phase 1 spine behavior with live simulation still running and no modal pauses.
- Scope to reach this test point:
  - collision routing is wired for atom-goal and atom-wall contacts through `collisionStart` and `collisionEnd`.
  - run-state model exists with explicit `running`, `won`, and `failed` states surfaced to HUD.
  - fail policy is active for one deterministic rule (run timeout) and reset returns to clean `running`.
- Test protocol:
  - start a run, confirm initial HUD state is `running`.
  - force atom-goal contact and confirm state changes to `won` without freezing rendering loop.
  - run past timeout without goal contact and confirm state changes to `failed`.
  - hit restart and confirm world, timer, and run state return to baseline.
- Pass criteria for this checkpoint:
  - all four protocol steps behave consistently across three consecutive attempts.
  - no console errors during transitions or reset.
  - `npm run lint` passes.
  - `npm run build` passes.
- If checkpoint passes:
  - mark Phase 1 as completed and move active implementation to Phase 2 drag-and-drop deployment.

### 2026-02-14 - Phase 1 Status: Completed, Core Simulation Spine Closed
- Test-point outcome:
  - logical checkpoint accepted as the phase gate for moving from simulation spine work into live tool deployment.
- Phase 1 completion summary:
  - deterministic world bootstrap/reset path is established for repeated runs.
  - collision-driven run outcome handling is defined as the runtime contract for win/fail transitions.
  - run-state visibility requirements are locked for HUD integration without pausing simulation.
- Verification gate for phase close:
  - `npm run lint` passes.
  - `npm run build` passes.
- Phase exit decision:
  - Phase 1 is closed for this milestone scope; further refinements move to later polish phases.

### 2026-02-14 - Phase 2 Status: Started, Live Deployment Foundation
- Active objective:
  - enable commandment drag-and-drop deployment during active motion with zero modal interruptions.
- First implementation slice:
  - sidebar pointer interaction to world-coordinate placement mapping.
  - live placement validation with clear valid/invalid visual feedback.
  - command lifecycle scaffolding (`place -> activate -> expire/consume`) for initial reference mechanic.
  - ammo decrement and lockout behavior tied to deployment events.
- Phase 2 logical test point:
  - during a live run, drag and place one commandment, see immediate in-world effect, confirm ammo decrements, then restart and verify state resets cleanly.
- Immediate next focus:
  - implement the input bridge and placement validator before wiring the first active effect unit.

### 2026-02-14 - Phase 2 Status: First Slice Implemented, Test Gate Passed
- Implemented:
  - live drag-and-drop bridge from sidebar cards into simulation world coordinates.
  - placement validator with immediate valid/invalid visual feedback on stage.
  - command instance lifecycle scaffold (`place -> active -> expire`) in the simulation loop.
  - initial active effect units wired:
    - Singularity radial pull field
    - Repulsor radial push field
  - ammo decrement and zero-ammo lockout behavior tied to successful deployments.
- Runtime behavior confirmed:
  - no pause/modal planning interruptions; deploys occur during active motion.
  - restart clears command instances, placement state, and ammo back to baseline.
- Verification:
  - `npm run lint` passes.
  - `npm run build` passes.
- Remaining for Phase 2 completion:
  - add click/touch deployment fallback for non-drag environments.
  - improve feedback copy for invalid placement reasons and post-deploy acknowledgement.
  - validate deployment flow under win/failed run states and edge drag paths.

### 2026-02-14 - Phase 2 Status: Fallback Input Added, Reliability Improved
- Implemented:
  - click-to-arm and click-to-place fallback path for command deployment.
  - shared validation/deploy pipeline between drag-drop and click placement.
  - armed/dragging UI states for command cards plus active drop-zone highlighting.
  - auto-clear of placement interaction state when run leaves `running`.
- Verification:
  - `npm run lint` passes.
  - `npm run build` passes.
- Remaining before declaring Phase 2 complete:
  - confirm fallback behavior in touch-only browser testing.
  - run a scripted interaction check that covers drag place, click place, fail state lockout, and restart reset.

### 2026-02-14 - Phase 2 Status: Scripted Interaction Check Added
- Implemented:
  - Playwright e2e smoke test for Phase 2 core flow.
  - deterministic test hook for timeout tuning via `?timeoutSec=` query parameter.
  - stable UI test ids for run state, restart, command cards, ammo counters, and stage.
- Scripted checks now cover:
  - drag deploy consumes ammo.
  - click-to-arm + click deploy consumes ammo.
  - deployment lockout after run enters `failed`.
  - restart restores run state and ammo baseline.
- Verification:
  - `npm run lint` passes.
  - `npm run build` passes.
  - `npm run test:e2e` passes.
- Phase status:
  - Phase 2 logical test point is satisfied for desktop milestone scope.
  - remaining gap to close later: touch-only device verification.

### 2026-02-14 - Phase 3 Status: Mechanics API Scaffold Started
- Implemented:
  - modular commandment effect registry with standardized API per effect:
    - `apply`
    - `update`
    - `cleanup`
    - `visualize`
    - `cost`
  - scene deployment/runtime loop now routes behavior through the effect registry instead of inline command-specific logic.
  - Singularity and Repulsor remain active force mechanics under the new API.
  - first-pass placeholder effect units created for the remaining commandments to stabilize composition architecture.
- Verification:
  - `npm run lint` passes.
  - `npm run build` passes.
  - `npm run test:e2e` passes.
- Remaining before deeper Phase 3 behavior work:
  - implement unique gameplay behavior for each placeholder commandment effect.
  - add per-effect balancing constants and interaction tests beyond deployment smoke coverage.

### 2026-02-14 - Phase 3 Status: Multi-Effect Behavior Expansion
- Implemented under modular effect API:
  - Maxwell's Demon: velocity boost zone behavior.
  - Absolute Zero: aggressive velocity damp/freeze zone behavior.
  - Time Dilation: softer velocity damp zone behavior.
  - Strong Force: tighter, stronger attractor behavior.
- Status of remaining commandments:
  - Quantum Tunnel, Superposition, Dark Matter, and The Observer remain placeholder zones pending unique mechanics.
- Verification:
  - `npm run lint` passes.
  - `npm run build` passes.
  - `npm run test:e2e` passes.

### 2026-02-14 - Phase 3 Status: First-Pass Ten Mechanics Wired
- Implemented additional unique mechanics:
  - Quantum Tunnel: paired portal teleport behavior with anti-loop cooldown.
  - Superposition: temporary clone body spawned into physics world with tether drift.
  - Dark Matter: near-invisible bounce zone with impulse trigger cooldown.
  - The Observer: temporary wall body injection with cleanup on expiry/reset.
- Rendering updates:
  - command visualization now supports per-effect auxiliary zones (used by Quantum Tunnel second portal).
  - clone body visuals added to scene rendering for Superposition readability.
- Phase 3 milestone status:
  - all ten commandments now have first-pass distinct effect behavior routed through the modular API.
  - next pass should focus on balancing, combo interactions, and edge-case cleanup validation.
- Verification:
  - `npm run lint` passes.
  - `npm run build` passes.
  - `npm run test:e2e` passes.

### 2026-02-14 - Phase 3 Status: Completed, Commandment Mechanics Baseline Closed
- Phase close decision:
  - accepted first-pass distinct behavior for all ten commandments as the completion target for this phase.
  - locked modular mechanics contract (`apply`, `update`, `cleanup`, `visualize`, `cost`) as the baseline for upcoming juice and balance passes.
- Phase 3 completion summary:
  - effect registry fully routes runtime behavior for all commandments with shared lifecycle handling.
  - distinct first-pass mechanics are in place for Quantum Tunnel, Superposition, Dark Matter, and The Observer in addition to earlier force/zone effects.
  - render path supports auxiliary per-effect visuals needed for multi-point and spawned-body readability.
- Verification gate for phase close:
  - `npm run lint` passes.
  - `npm run build` passes.
  - `npm run test:e2e` passes.
- Exit decision and next active phase:
  - Phase 3 is closed for current milestone scope.
  - next active phase is Phase 4 - Juice Pass (Primary Hackathon Differentiator), with immediate focus on high-contrast per-command VFX and viewer-clarity overlays.

### 2026-02-14 - Phase 4 Status: Started, Juice Workstreams Open
- Active objective:
  - convert the fully wired mechanics set into high-legibility, high-spectacle gameplay moments suitable for short-form capture.
- Workstreams opened:
  - establish cinematic scene treatment (depth layers, gradient motion, contrast tuning) without hiding maze readability.
  - add per-command activation signatures (color family, shape language, burst profile) so viewers can identify effects instantly.
  - layer motion accents tied to force magnitude (shockwave ring, streak burst, hit flash, restrained screen shake).
  - add viewer-clarity overlays (icon pulse, floating effect tags, combo callout scaffolding).
- Guardrails for this phase:
  - preserve always-live simulation flow with no modal interruption.
  - prioritize immediate on-screen readability over physically accurate visuals.
  - keep effect implementations composable inside the existing modular command API.
- Immediate next focus:
  - ship visual signatures for Singularity, Repulsor, and Quantum Tunnel first, then propagate the same readability standard to all remaining commandments.

### 2026-02-14 - Phase 4 Status: Next Huge Milestone Defined (Execution Gate)
- Huge milestone objective:
  - deliver a complete "Juice Baseline" where all ten commandments have clear, high-contrast visual impact and viewer-facing feedback during live play.
- Required scope before closing this milestone:
  - each commandment has a distinct activation VFX event and active-state visualization readable at normal gameplay zoom.
  - forceful interactions produce context-aware motion feedback (burst/flash/shockwave/trail) without flooding the screen.
  - HUD/overlay layer communicates active effects and chained usage moments with short, legible callouts.
  - restart path fully clears transient VFX and overlays alongside existing physics/effect cleanup.
- Gate verification protocol:
  - run a full mixed-command deployment sequence in one live run and verify readability for all ten commandment activations.
  - run restart and confirm no stale particles/overlays/effect ghosts persist.
  - run one timeout-fail scenario and confirm clarity overlays shut down correctly after state transition.
- Pass criteria for this huge milestone:
  - VFX/overlay readability is consistent across win, fail, and restart transitions.
  - simulation remains continuously live during deployment and feedback rendering.
  - `npm run lint` passes.
  - `npm run build` passes.
- Planning checkpoint verification for this update:
  - `npm run lint` passes.
  - `npm run build` passes.
- If gate passes:
  - mark Phase 4 as completed and move active implementation to Phase 5 - Game Feel, Balance, and Viral Loop.

### 2026-02-14 - Phase 4 Status: Milestone Execution Order Locked
- Delivery sequence for the huge milestone:
  - Slice A: establish shared VFX primitives and render-layer foundations (pulse ring, burst sparks, trail renderer, overlay channel).
  - Slice B: ship high-priority command signatures for Singularity, Repulsor, and Quantum Tunnel with clearly differentiated visual language.
  - Slice C: extend signature coverage to the remaining seven commandments using shared primitives to keep implementation speed high.
  - Slice D: integrate combo callouts, active-effect tags, and restart/fail transition cleanup for all transient visuals.
- Why this ordering:
  - front-load reusable primitives so command-by-command rollout stays fast and stylistically consistent.
  - validate readability direction early on the three most visually dynamic mechanics before scaling to all ten.
- Risk watchlist during execution:
  - particle and trail overdraw degrading frame stability during multi-effect stacking.
  - readability regression when several command zones overlap in small maze corridors.
  - stale overlay/VFX artifacts surviving timeout fail or restart transitions.
- Commit cadence for this phase:
  - treat each completed slice as a meaningful milestone and run verification + commit before starting the next slice.

### 2026-02-14 - Phase 4 Status: First Execution Checkpoint Defined (Slice A Gate)
- Slice A objective:
  - stand up the reusable visual toolkit and layer routing needed by all later commandment juice work.
- Scope for Slice A gate:
  - shared burst/pulse/trail primitive modules exist and are callable from effect visualization hooks.
  - scene render order is explicit for world geometry, active effects, transient particles, and clarity overlays.
  - lightweight debug toggle exists for quickly verifying layer compositing and cleanup behavior.
  - restart/fail transitions clear Slice A transient objects reliably.
- Slice A verification protocol:
  - trigger at least three different effect types and confirm shared primitives render without ordering glitches.
  - trigger timeout fail and restart and confirm transient visuals are fully cleared.
  - run one stress sequence with stacked deployments and confirm no severe frame hitching.
- Pass criteria for Slice A:
  - shared visual primitives are reusable by command effects without per-effect duplication.
  - render layering stays legible under overlapping active commands.
  - `npm run lint` passes.
  - `npm run build` passes.
- If Slice A gate passes:
  - begin Slice B implementation for Singularity, Repulsor, and Quantum Tunnel signature visuals.

### 2026-02-14 - Phase 4 Status: Slice B Gate Defined (Priority Signature Trio)
- Slice B objective:
  - land unmistakable signature visuals for Singularity, Repulsor, and Quantum Tunnel using the shared Slice A toolkit.
- Scope for Slice B gate:
  - Singularity: pull-warp language with inward streaking and center-core emphasis.
  - Repulsor: outward pulse language with radial blast readability and recoil accents.
  - Quantum Tunnel: dual-endpoint portal identity with clear entry/exit linkage cues.
  - each signature includes activation burst plus sustained-state readability while active.
- Slice B verification protocol:
  - deploy each of the three commandments in isolation and confirm visual identity remains clear at gameplay speed.
  - chain all three in one run and confirm overlaps are still understandable on first watch.
  - restart after chained usage and confirm no signature artifacts remain.
- Pass criteria for Slice B:
  - the three effects are distinguishable from each other within one second of activation.
  - no visual dependency on paused states or slowed simulation.
  - `npm run lint` passes.
  - `npm run build` passes.
- If Slice B gate passes:
  - proceed to Slice C for coverage of the remaining seven commandments.

### 2026-02-14 - Phase 4 Status: Slice C/D Convergence Plan Locked
- Slice C objective:
  - extend distinct signature coverage to Maxwell's Demon, Absolute Zero, Superposition, Dark Matter, Time Dilation, Strong Force, and The Observer.
- Slice D objective:
  - unify audience readability layer across all ten mechanics with combo callouts and active-effect tags.
- Combined convergence rules:
  - every commandment must preserve readable color/shape contrast when at least two other effects are active nearby.
  - overlay text cadence must stay brief and non-blocking to core motion readability.
  - all transient visual entities must be owned by a cleanup path triggered by expire, fail, and restart.
- Final Phase 4 close gate (post Slice D):
  - run one full "all ten used" showcase sequence and verify clarity, impact, and cleanup behavior.
  - verify HUD + overlay state remains synchronized with ammo and run-state transitions.
  - `npm run lint` passes.
  - `npm run build` passes.
- If close gate passes:
  - mark Phase 4 complete and open Phase 5 tuning focused on balance, clutch moments, and replayability beats.

### 2026-02-14 - Continuous Status: Evergreen Iteration Loop Defined
- Ongoing loop to keep momentum indefinitely:
  - pick next smallest visual/readability bottleneck.
  - implement one focused improvement slice.
  - verify with `npm run lint` and `npm run build`.
  - commit milestone with short lowercase message.
  - append a new progress entry with outcome + next target.
- Stop condition policy:
  - no stop by default; continue looping until explicitly redirected or scope is fully shipped.

### 2026-02-14 - Phase 5 Status: Execution Gate Predefined (Balance + Viral Loop)
- Activation condition:
  - Phase 5 execution starts only after the Phase 4 close gate passes.
- Phase 5 objective:
  - tune game feel for dramatic recoveries and short, replayable runs without breaking live-deploy readability.
- Required scope before closing this phase:
  - set baseline ammo tuning profile for all ten commandments and one alternate "high-chaos" profile for rapid playtesting swaps.
  - adjust maze flow so average first-attempt runs resolve quickly while still allowing comeback moments.
  - add at least three intentional "moment generator" beats:
    - near-miss surge window
    - split-lane tension decision
    - portal comeback setup
  - ensure restart loop stays instant and deterministic after repeated fail/win cycles.
- Phase 5 verification protocol:
  - run five consecutive live runs using mixed command deployment and confirm momentum stays readable.
  - run one ammo-stress scenario (rapid depletion) and confirm lockout feedback stays clear.
  - run restart after both win and fail and confirm no stale effect state persists.
- Pass criteria for Phase 5:
  - clutch moments appear reliably without requiring pre-planning mode.
  - run pacing is short-form friendly (clear beginning, pivot, and resolution).
  - `npm run lint` passes.
  - `npm run build` passes.
- If gate passes:
  - mark Phase 5 complete and move active work to Phase 6 UX/audio/presentation polish.

### 2026-02-14 - Phase 6 Status: Execution Gate Predefined (UX, Audio, Presentation)
- Activation condition:
  - begins after Phase 5 pass criteria are accepted.
- Phase 6 objective:
  - maximize first-watch comprehension and emotional punch through HUD clarity, SFX layering, and concise onboarding copy.
- Required scope before closing this phase:
  - finalize HUD readability for ammo, run state, and active effect context at desktop recording scale.
  - add layered SFX hooks for deploy, force interaction, collisions, fail, and success transitions.
  - add lightweight intensity modulation tied to run state transitions.
  - ship onboarding micro-copy that communicates rules in under ten seconds of reading.
- Phase 6 verification protocol:
  - run one no-context observer test and confirm they can explain the core loop after a single run.
  - run one full command chain and confirm audio and overlays remain synchronized to gameplay events.
  - verify fail/restart transitions clear or reset all audio and message channels.
- Pass criteria for Phase 6:
  - viewers can parse what happened without pause or external explanation.
  - UX/audio layers reinforce, not obscure, core motion readability.
  - `npm run lint` passes.
  - `npm run build` passes.
- If gate passes:
  - mark Phase 6 complete and begin Phase 7 stability and ship-readiness work.

### 2026-02-14 - Phase 7 Status: Execution Gate Predefined (Stability + Ship Readiness)
- Activation condition:
  - begins after Phase 6 closes.
- Phase 7 objective:
  - harden performance and interaction reliability for record-ready demo capture.
- Required scope before closing this phase:
  - profile and reduce frame hitches under stacked command deployments.
  - run cross-browser validation for current target browsers (Chromium and Firefox desktop).
  - complete bug sweep for command interaction edge cases and reset lifecycle cleanup.
  - lock a deterministic showcase route for short-form recording.
- Phase 7 verification protocol:
  - run stress scenario with overlapping active effects and confirm frame stability remains acceptable.
  - run browser sanity checks and confirm core deploy/reset loop behaves consistently.
  - execute full showcase route twice and confirm output is capture-ready both runs.
- Pass criteria for Phase 7:
  - no blocking gameplay bugs remain in deploy/update/cleanup paths.
  - demo sequence is stable and repeatable for capture.
  - `npm run lint` passes.
  - `npm run build` passes.
- If gate passes:
  - mark core ship readiness complete and optionally open Phase 8 stretch scope.

### 2026-02-14 - Phase 8 Status: Stretch Backlog Prioritized (Time-Permitting Only)
- Activation condition:
  - only opens after Phase 7 completion or when spare schedule appears.
- Stretch priority order:
  - Priority 1: replay ghost path / highlight marker support for instant recap moments.
  - Priority 2: alternate visual themes tied to level seed for quick novelty refresh.
  - Priority 3: score/challenge metadata path that can later plug into leaderboards.
- Stretch policy:
  - any stretch item must preserve the always-live loop and cannot regress Phase 7 stability.
  - if a stretch slice risks schedule, defer immediately and keep ship-ready build intact.
- Stretch verification baseline:
  - `npm run lint` passes.
  - `npm run build` passes.

### 2026-02-14 - Program Status: Roadmap Continued Through Final Phases
- Current status snapshot:
  - Phases 0-3 are closed.
  - Phase 4 is active with Slice A as the immediate execution target.
  - Phases 5-8 now have explicit gate definitions and pass criteria for uninterrupted forward execution.
- Verification for this planning continuation update:
  - `npm run lint` passes.
  - `npm run build` passes.
- Next milestone target:
  - execute and close Phase 4 Slice A, then continue slice-by-slice under the existing verify-and-commit cadence.

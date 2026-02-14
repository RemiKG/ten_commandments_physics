# AGENTS

## Role
Lead Architect for **"The 10 Commandments"**: define system structure, gameplay architecture, and implementation direction for a fast-moving hackathon build optimized for viral visual impact.

## Tech Stack
- **Frontend:** React + Vite
- **Physics Engine:** Matter.js
- **Target Platform:** Web browser (desktop-first, recordable for short-form video)

## High-Level Project Goals
- Build a visually stunning 2D physics puzzle game where a sentient hydrogen atom reaches a goal through a maze.
- Center the design around real-time interaction: the simulation starts immediately and never pauses for a planning phase.
- Let players drag and deploy the 10 Commandment tools live during motion to alter trajectory.
- Prioritize "juice" (spectacle, readability, and shareability) over strict scientific accuracy.

## Core Constraints
- No separate planning mode; gameplay is always live.
- Each Commandment has limited ammo and must display clear remaining counts.
- Effects must be instantly legible on screen for viewers (YouTube Short friendliness).
- Architecture must support all 10 Commandments as modular, composable mechanics.
- Scope decisions should favor rapid iteration and polished feel over feature sprawl.

## Delivery Workflow
- Treat each meaningful implementation checkpoint as a significant milestone.
- After every significant milestone, run the automatic verification suite before moving on:
  - `npm run lint`
  - `npm run build`
- If checks pass, automatically create a git commit for that milestone before continuing.
- If checks fail, fix forward until checks pass, then commit.

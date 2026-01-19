# 3D Pac-Man (Raw three.js + ECS) Design

Date: 2026-01-19

## Summary
Build a classic Pac-Man experience with a 3D, high-poly look. The maze follows the original layout, rendered as an extruded 3D labyrinth. Gameplay uses hybrid movement (continuous with junction snapping) driven by physics (Rapier), approximating arcade timing and ghost behaviors. React is only the shell; the game runs in a fixed-step ECS loop with raw three.js rendering.

## Goals
- Classic maze layout, 3D extruded walls, high-poly meshes.
- Procedural geometry for characters and maze, with optional glTF export for Blender edits.
- Hybrid movement: continuous steering with auto-snap at junctions for arcade feel.
- Overhead follow camera that rotates with Pac-Man's movement direction.
- Desktop keyboard controls + mobile swipe controls.
- C-64 style procedural audio via WebAudio.
- 3D in-world HUD (score, lives, level).

## Non-Goals (for initial build)
- Exact tile-center movement accuracy.
- Multiplayer or networked play.
- External asset pipeline at launch (glTF export is optional tooling).

## Architecture
- **React + Vite + TypeScript**: React mounts a full-screen canvas and a minimal UI shell.
- **three.js**: single Scene, PerspectiveCamera, WebGLRenderer.
- **ECS**: bitecs world; all gameplay state in components.
- **Physics**: Rapier for walls and dynamic bodies.
- **Loop**: requestAnimationFrame with fixed-timestep simulation (e.g., 60Hz). Render every frame.

## ECS Components (examples)
- Transform (pos/rot/scale), Velocity, RenderMesh, Collider, RigidBody
- Pacman, Ghost, Pellet, Energizer, Gate, Tunnel
- AIState (scatter/chase/frightened/eaten), Target, Timers
- Score, Lives, Level
- InputIntent, CameraFollow, HUD

## System Order (per tick)
1. Input (keyboard + swipe) -> InputIntent
2. Junction alignment/snap (grid + requested direction)
3. Movement steering -> apply forces/impulses
4. Ghost AI state machines and targeting
5. Physics step (Rapier)
6. Transform sync (physics -> ECS)
7. Interactions (pellets, energizers, collisions)
8. Score/Lives/Level updates
9. Animation (mouth angle, bobbing, horn sway)
10. Audio events (procedural WebAudio cues)
11. Render sync (ECS -> three.js meshes)

## World + Meshes
- **Maze**: classic Pac-Man layout, extruded into 3D walls. Bevels and rounded edges for high-poly look.
- **Floor/ceiling**: separate meshes to support subtle ramps/bumps.
- **Pac-Man**: high-poly sphere with wedge mouth; animated via mouth angle + squash/stretch.
- **Ghosts**: smooth blobs with parametric horns and color variants.
- **Pellets/Energizers**: instanced meshes for performance.
- **Materials**: clean studio style; glossy plastics; neutral environment reflections.
- **Lighting**: key/fill/rim setup for readability from top-down camera.

## Camera
- Overhead view, follows Pac-Man position.
- Rotates to face Pac-Man's movement direction (default mode).
- Slight damping for smooth motion.

## Controls
- **Desktop**: arrow keys/WASD.
- **Mobile**: swipe to turn (directional).

## Gameplay Rules (Approximate Arcade)
- Scatter/chase cycles, frightened mode timing, tunnel slowdowns.
- Classic ghost targeting formulas adapted to hybrid movement.
- Collisions are physics-based with grid-aligned turn snapping.
- Level progression increases speed/AI timings.

## HUD (In-World)
- 3D score/lives/level signage near maze entry and ghost house.
- Text meshes with bevels to match high-poly style.

## Audio
- WebAudio procedural C-64 style effects (pellet, energizer, ghost eaten, death, level clear).
- No external audio files required.

## Error Handling
- Validate maze graph on startup (closed walls, reachable pellets).
- Clamp physics anomalies (NaN, runaway velocity).
- Debug overlay toggle for entity stats and timers.

## Testing
- Unit tests for AI targeting, timers, scoring, pellet logic (Vitest).
- Headless ECS simulation tests for state transitions.
- Invariant checks in a short deterministic replay.

## Export (Optional)
- glTF export tool for procedurally generated meshes.
- Preserves material names for Blender edits.

## Risks
- Continuous movement may feel less arcade-accurate.
- Physics + ECS sync complexity.
- High-poly meshes may impact performance on mobile.

## Milestones
1. Project scaffold + basic render loop
2. Maze generation and physics walls
3. Pac-Man + pellet collection
4. Ghost AI + frightened mode
5. HUD, audio, level progression
6. Polish and export tooling

# Hybrid Movement + Camera + Ghost Targeting Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement hybrid grid-snapped movement, overhead follow camera rotation, and classic ghost targeting helpers to support arcade-accurate gameplay.

**Architecture:** Add pure grid and targeting helpers, then use them in a player steering function that snaps at junctions and drives Rapier bodies. Camera follow is a pure math helper applied to the three.js camera. Keep logic testable and independent from rendering state.

**Tech Stack:** TypeScript, Vitest, @dimforge/rapier3d-compat, three.js.

---

### Task 1: Grid Helpers for Walkability + Junctions

**Files:**
- Create: `src/game/maze/grid.ts`
- Create: `src/game/maze/grid.test.ts`

**Step 1: Write the failing test**
Create `src/game/maze/grid.test.ts`:
```ts
import { getWalkableDirs, isJunction, isWalkable, toGrid, toWorld } from './grid';

const layout = [
  '#####',
  '#...#',
  '#...#',
  '#...#',
  '#####'
];

test('isWalkable returns false for walls', () => {
  expect(isWalkable(layout, 0, 0)).toBe(false);
  expect(isWalkable(layout, 1, 1)).toBe(true);
});

test('toGrid rounds to nearest tile center', () => {
  expect(toGrid({ x: 1.2, z: 2.6 })).toEqual({ x: 1, z: 3 });
});

test('toWorld returns world coordinates for grid', () => {
  expect(toWorld({ x: 2, z: 3 })).toEqual({ x: 2, z: 3 });
});

test('getWalkableDirs returns cardinal walkable directions', () => {
  const dirs = getWalkableDirs(layout, { x: 2, z: 2 });
  expect(dirs).toEqual(
    expect.arrayContaining([
      { x: 1, z: 0 },
      { x: -1, z: 0 },
      { x: 0, z: 1 },
      { x: 0, z: -1 }
    ])
  );
});

test('isJunction true when 3+ exits', () => {
  expect(isJunction(layout, { x: 2, z: 2 })).toBe(true);
  expect(isJunction(layout, { x: 1, z: 1 })).toBe(false);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/maze/grid.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/maze/grid.ts`:
```ts
export type GridPos = { x: number; z: number };
export type Dir = { x: number; z: number };

export const CARDINAL_DIRS: Dir[] = [
  { x: 1, z: 0 },
  { x: -1, z: 0 },
  { x: 0, z: 1 },
  { x: 0, z: -1 }
];

export function isWalkable(layout: string[], x: number, z: number) {
  const row = layout[z];
  const ch = row?.[x] ?? '#';
  return ch !== '#';
}

export function toGrid(pos: { x: number; z: number }): GridPos {
  return { x: Math.round(pos.x), z: Math.round(pos.z) };
}

export function toWorld(grid: GridPos) {
  return { x: grid.x, z: grid.z };
}

export function getWalkableDirs(layout: string[], grid: GridPos) {
  return CARDINAL_DIRS.filter((dir) =>
    isWalkable(layout, grid.x + dir.x, grid.z + dir.z)
  );
}

export function isJunction(layout: string[], grid: GridPos) {
  return getWalkableDirs(layout, grid).length >= 3;
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/maze/grid.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/maze/grid.ts src/game/maze/grid.test.ts
git commit -m "test: add grid helpers for junctions"
```

---

### Task 2: Junction Snap + Turn Decision Helper

**Files:**
- Create: `src/game/movement/junction.ts`
- Create: `src/game/movement/junction.test.ts`

**Step 1: Write the failing test**
Create `src/game/movement/junction.test.ts`:
```ts
import { snapTurn } from './junction';

const layout = [
  '#####',
  '#...#',
  '#...#',
  '#...#',
  '#####'
];

test('snapTurn snaps and turns at a junction when desired is open', () => {
  const result = snapTurn(layout, { x: 2.1, z: 2.05 }, { x: 1, z: 0 }, { x: 0, z: -1 }, 0.2);
  expect(result.dir).toEqual({ x: 0, z: -1 });
  expect(result.pos).toEqual({ x: 2, z: 2 });
});

test('snapTurn keeps direction when desired is blocked', () => {
  const result = snapTurn(layout, { x: 1.05, z: 1.05 }, { x: 1, z: 0 }, { x: 0, z: -1 }, 0.2);
  expect(result.dir).toEqual({ x: 1, z: 0 });
});

test('snapTurn does not turn when not near junction', () => {
  const result = snapTurn(layout, { x: 2.6, z: 2.4 }, { x: 1, z: 0 }, { x: 0, z: -1 }, 0.2);
  expect(result.dir).toEqual({ x: 1, z: 0 });
  expect(result.pos).toEqual({ x: 2.6, z: 2.4 });
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/movement/junction.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/movement/junction.ts`:
```ts
import { isWalkable, toGrid } from '../maze/grid';
import type { Dir, GridPos } from '../maze/grid';

export function snapTurn(
  layout: string[],
  pos: { x: number; z: number },
  currentDir: Dir,
  desiredDir: Dir,
  threshold = 0.2
) {
  const grid = toGrid(pos);
  const dx = Math.abs(pos.x - grid.x);
  const dz = Math.abs(pos.z - grid.z);
  if (dx > threshold || dz > threshold) {
    return { pos, dir: currentDir };
  }

  const wantsMove = desiredDir.x !== 0 || desiredDir.z !== 0;
  if (!wantsMove) {
    return { pos: { x: grid.x, z: grid.z }, dir: currentDir };
  }

  const next: GridPos = { x: grid.x + desiredDir.x, z: grid.z + desiredDir.z };
  if (!isWalkable(layout, next.x, next.z)) {
    return { pos: { x: grid.x, z: grid.z }, dir: currentDir };
  }

  return { pos: { x: grid.x, z: grid.z }, dir: desiredDir };
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/movement/junction.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/movement/junction.ts src/game/movement/junction.test.ts
git commit -m "test: add junction snap helper"
```

---

### Task 3: Player Steering with Rapier + Snap

**Files:**
- Create: `src/game/physics/playerMovement.ts`
- Create: `src/game/physics/playerMovement.test.ts`

**Step 1: Write the failing test**
Create `src/game/physics/playerMovement.test.ts`:
```ts
import { initRapier } from './rapier';
import { createPlayerBody } from './player';
import { steerPlayer } from './playerMovement';

const layout = [
  '#####',
  '#...#',
  '#...#',
  '#...#',
  '#####'
];

test('steerPlayer snaps and sets velocity toward desired direction', async () => {
  const RAPIER = await initRapier();
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  const body = createPlayerBody(world, { x: 2.05, y: 0, z: 2.05 });

  const dir = steerPlayer(body, layout, { x: 1, z: 0 }, { x: 0, z: -1 }, 2, 0.2);
  const vel = body.linvel();

  expect(dir).toEqual({ x: 0, z: -1 });
  expect(vel.x).toBeCloseTo(0, 3);
  expect(vel.z).toBeCloseTo(-2, 3);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/physics/playerMovement.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/physics/playerMovement.ts`:
```ts
import type RAPIER from '@dimforge/rapier3d-compat';
import { snapTurn } from '../movement/junction';
import type { Dir } from '../maze/grid';

export function steerPlayer(
  body: RAPIER.RigidBody,
  layout: string[],
  currentDir: Dir,
  desiredDir: Dir,
  speed: number,
  snapThreshold = 0.2
) {
  const pos = body.translation();
  const snapped = snapTurn(
    layout,
    { x: pos.x, z: pos.z },
    currentDir,
    desiredDir,
    snapThreshold
  );

  body.setTranslation({ x: snapped.pos.x, y: pos.y, z: snapped.pos.z }, true);
  body.setLinvel({ x: snapped.dir.x * speed, y: 0, z: snapped.dir.z * speed }, true);
  return snapped.dir;
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/physics/playerMovement.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/physics/playerMovement.ts src/game/physics/playerMovement.test.ts
git commit -m "test: add player steering with snap"
```

---

### Task 4: Overhead Follow Camera Math

**Files:**
- Create: `src/game/camera/follow.ts`
- Create: `src/game/camera/follow.test.ts`

**Step 1: Write the failing test**
Create `src/game/camera/follow.test.ts`:
```ts
import { computeFollowCamera } from './follow';

test('camera offset rotates with movement direction', () => {
  const result = computeFollowCamera(
    { x: 0, y: 0, z: 0 },
    { x: 0, z: 1 },
    { distance: 5, height: 10 }
  );

  expect(result.position).toEqual({ x: 0, y: 10, z: -5 });
});

test('camera offset rotates when heading east', () => {
  const result = computeFollowCamera(
    { x: 0, y: 0, z: 0 },
    { x: 1, z: 0 },
    { distance: 5, height: 10 }
  );

  expect(result.position).toEqual({ x: -5, y: 10, z: 0 });
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/camera/follow.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/camera/follow.ts`:
```ts
export type Vec3 = { x: number; y: number; z: number };
export type Dir = { x: number; z: number };

export function computeFollowCamera(
  target: Vec3,
  dir: Dir,
  options: { distance?: number; height?: number } = {}
) {
  const distance = options.distance ?? 6;
  const height = options.height ?? 8;
  const heading = dir.x === 0 && dir.z === 0 ? 0 : Math.atan2(dir.x, dir.z);

  const offsetX = -Math.sin(heading) * distance;
  const offsetZ = -Math.cos(heading) * distance;

  return {
    position: {
      x: target.x + offsetX,
      y: height,
      z: target.z + offsetZ
    },
    lookAt: { x: target.x, y: 0, z: target.z },
    heading
  };
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/camera/follow.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/camera/follow.ts src/game/camera/follow.test.ts
git commit -m "test: add follow camera math"
```

---

### Task 5: Classic Ghost Targeting Formulas

**Files:**
- Create: `src/game/ai/targets.ts`
- Create: `src/game/ai/targets.test.ts`

**Step 1: Write the failing test**
Create `src/game/ai/targets.test.ts`:
```ts
import { targetBlinky, targetClyde, targetInky, targetPinky } from './targets';

const pac = { x: 10, z: 10 };

// Classic Pinky bug: when facing up, offset left too.
const up = { x: 0, z: -1 };
const right = { x: 1, z: 0 };

test('blinky targets pacman tile', () => {
  expect(targetBlinky(pac)).toEqual({ x: 10, z: 10 });
});

test('pinky targets 4 tiles ahead (right)', () => {
  expect(targetPinky(pac, right)).toEqual({ x: 14, z: 10 });
});

test('pinky uses classic up bug (left offset)', () => {
  expect(targetPinky(pac, up)).toEqual({ x: 6, z: 6 });
});

test('inky doubles vector from blinky to two-ahead tile', () => {
  const blinky = { x: 8, z: 10 };
  expect(targetInky(pac, right, blinky)).toEqual({ x: 14, z: 10 });
});

test('clyde targets pacman when far, scatter when near', () => {
  const scatter = { x: 0, z: 20 };
  expect(targetClyde(pac, { x: 0, z: 0 }, scatter)).toEqual(pac);
  expect(targetClyde(pac, { x: 12, z: 12 }, scatter)).toEqual(scatter);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/ai/targets.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/ai/targets.ts`:
```ts
export type GridPos = { x: number; z: number };
export type Dir = { x: number; z: number };

function add(a: GridPos, b: GridPos) {
  return { x: a.x + b.x, z: a.z + b.z };
}

function scale(a: GridPos, k: number) {
  return { x: a.x * k, z: a.z * k };
}

function distanceSq(a: GridPos, b: GridPos) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return dx * dx + dz * dz;
}

export function targetBlinky(pac: GridPos) {
  return { x: pac.x, z: pac.z };
}

export function targetPinky(pac: GridPos, dir: Dir) {
  if (dir.x === 0 && dir.z === -1) {
    return { x: pac.x - 4, z: pac.z - 4 };
  }
  return add(pac, scale(dir, 4));
}

export function targetInky(pac: GridPos, dir: Dir, blinky: GridPos) {
  let ahead = add(pac, scale(dir, 2));
  if (dir.x === 0 && dir.z === -1) {
    ahead = { x: pac.x - 2, z: pac.z - 2 };
  }
  const vector = { x: ahead.x - blinky.x, z: ahead.z - blinky.z };
  return { x: blinky.x + vector.x * 2, z: blinky.z + vector.z * 2 };
}

export function targetClyde(pac: GridPos, clyde: GridPos, scatter: GridPos) {
  return distanceSq(pac, clyde) > 64 ? pac : scatter;
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/ai/targets.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/ai/targets.ts src/game/ai/targets.test.ts
git commit -m "test: add classic ghost targets"
```

---

## Notes / Follow-ups
- Integrate steering and camera helpers into the main game loop and render systems.
- Add scatter/chase timer sequences and frightened mode transitions.
- Hook ghost targets into actual ghost steering once movement is in place.

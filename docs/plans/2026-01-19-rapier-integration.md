# Rapier Physics Integration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Integrate Rapier physics into the game runtime and build wall colliders from the maze layout.

**Architecture:** Add a Rapier init wrapper, build a physics world from the maze layout with static colliders, and initialize physics during game startup. Keep logic in `src/game/physics/*` with a small `initGameSystems` entry point.

**Tech Stack:** @dimforge/rapier3d-compat, Vitest, TypeScript, existing maze/collider helpers.

---

### Task 1: Rapier init wrapper

**Files:**
- Create: `src/game/physics/rapier.ts`
- Create: `src/game/physics/rapier.test.ts`
- Modify: `package.json`

**Step 1: Write the failing test**
Create `src/game/physics/rapier.test.ts`:
```ts
import { initRapier } from './rapier';

test('initRapier returns a Rapier module with World', async () => {
  const RAPIER = await initRapier();
  expect(RAPIER.World).toBeDefined();
  expect(RAPIER.ColliderDesc).toBeDefined();
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/physics/rapier.test.ts`
Expected: FAIL (module not found)

**Step 3: Install dependency (config exception)**
Run: `npm install @dimforge/rapier3d-compat`

**Step 4: Write minimal implementation**
Create `src/game/physics/rapier.ts`:
```ts
import RAPIER from '@dimforge/rapier3d-compat';

let rapierPromise: Promise<typeof RAPIER> | null = null;

export async function initRapier() {
  if (!rapierPromise) {
    rapierPromise = (async () => {
      await RAPIER.init();
      return RAPIER;
    })();
  }
  return rapierPromise;
}
```

**Step 5: Run test to verify it passes**
Run: `npm run test -- src/game/physics/rapier.test.ts`
Expected: PASS

**Step 6: Commit**
```bash
git add src/game/physics/rapier.ts src/game/physics/rapier.test.ts package.json package-lock.json

git commit -m "test: add Rapier init wrapper"
```

---

### Task 2: Build physics world + wall colliders

**Files:**
- Create: `src/game/physics/world.ts`
- Create: `src/game/physics/world.test.ts`

**Step 1: Write the failing test**
Create `src/game/physics/world.test.ts`:
```ts
import { MAZE_LAYOUT } from '../maze/layout';
import { buildWallColliders } from './colliders';
import { createPhysicsWorld } from './world';

test('createPhysicsWorld builds wall colliders in Rapier world', async () => {
  const { world } = await createPhysicsWorld(MAZE_LAYOUT);
  const expected = buildWallColliders(MAZE_LAYOUT).length;
  expect(world.numColliders()).toBe(expected);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/physics/world.test.ts`
Expected: FAIL (module not found)

**Step 3: Write minimal implementation**
Create `src/game/physics/world.ts`:
```ts
import { initRapier } from './rapier';
import { buildWallColliders } from './colliders';

export async function createPhysicsWorld(layout: string[]) {
  const RAPIER = await initRapier();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });

  const walls = buildWallColliders(layout);
  for (const wall of walls) {
    const desc = RAPIER.ColliderDesc.cuboid(wall.w / 2, 0.5, wall.h / 2);
    desc.setTranslation(wall.x + 0.5, 0, wall.z + 0.5);
    world.createCollider(desc);
  }

  return { world, walls };
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/physics/world.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/physics/world.ts src/game/physics/world.test.ts

git commit -m "test: build physics world from maze"
```

---

### Task 3: Initialize physics on startup

**Files:**
- Create: `src/game/setup.ts`
- Create: `src/game/setup.test.ts`
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`

**Step 1: Write the failing test**
Create `src/game/setup.test.ts`:
```ts
import { initGameSystems } from './setup';

test('initGameSystems creates a physics world with colliders', async () => {
  const { world } = await initGameSystems();
  expect(world.numColliders()).toBeGreaterThan(0);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/setup.test.ts`
Expected: FAIL (module not found)

**Step 3: Write minimal implementation**
Create `src/game/setup.ts`:
```ts
import { MAZE_LAYOUT } from './maze/layout';
import { createPhysicsWorld } from './physics/world';

export async function initGameSystems() {
  return createPhysicsWorld(MAZE_LAYOUT);
}
```

**Step 4: Update App to initialize physics**
Modify `src/App.tsx`:
```ts
import { initGameSystems } from './game/setup';

// inside useEffect
void initGameSystems();
```

**Step 5: Update App test to mock setup**
Modify `src/App.test.tsx`:
```ts
vi.mock('./game/setup', () => ({
  initGameSystems: () => Promise.resolve({ world: { numColliders: () => 1 } }),
}));
```

**Step 6: Run tests to verify they pass**
Run: `npm run test -- src/game/setup.test.ts`
Expected: PASS

**Step 7: Commit**
```bash
git add src/game/setup.ts src/game/setup.test.ts src/App.tsx src/App.test.tsx

git commit -m "test: init physics on startup"
```

---

Plan complete and saved to `docs/plans/2026-01-19-rapier-integration.md`. Two execution options:

1. Subagent-Driven (this session)
2. Parallel Session (separate)

Which approach?

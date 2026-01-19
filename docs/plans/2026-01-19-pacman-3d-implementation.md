# 3D Pac-Man Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a playable 3D Pac-Man with classic layout, continuous physics-based movement, ECS architecture, procedural high-poly meshes, C-64 style audio, and Playwright tests.

**Architecture:** Vite + React + TypeScript app where React only hosts a canvas; the game runs in a fixed-step ECS loop (bitecs). Raw three.js renders meshes; Rapier handles physics; WebAudio provides procedural SFX. Tests use Vitest for logic and Playwright for end-to-end.

**Tech Stack:** Vite, React, TypeScript, three.js, bitecs, @dimforge/rapier3d-compat, Vitest, @testing-library/react, Playwright, WebAudio.

---

### Task 1: Project Scaffold + Makefile (TDD exception for generator/config)

**Files:**
- Create: `Makefile`
- Create (via generator): `package.json`, `vite.config.ts`, `src/*`, `index.html`
- Modify: `package.json` (scripts)

**Step 1: Confirm TDD exception for generator/config**
- Note: Vite scaffolding and config files are generated. This is the only non-TDD step in the plan.

**Step 2: Scaffold Vite React TS app**
Run: `npm create vite@latest . -- --template react-ts`
Expected: project files generated in repo root

**Step 3: Install dependencies**
Run: `npm install`
Expected: `node_modules/` created, no errors

**Step 4: Add Makefile**
Create `Makefile`:
```make
.PHONY: install dev build preview test test-e2e lint

install:
	npm install

dev:
	npm run dev

build:
	npm run build

preview:
	npm run preview

test:
	npm run test

test-e2e:
	npm run test:e2e

lint:
	npm run lint
```

**Step 5: Add scripts to package.json**
Add (or update) scripts:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview --port 4173",
    "test": "vitest",
    "test:e2e": "playwright test",
    "lint": "eslint ."
  }
}
```

**Step 6: Commit**
```bash
git add Makefile package.json vite.config.ts src index.html

git commit -m "chore: scaffold vite app and makefile"
```

---

### Task 2: Configure Vitest + First UI Test (TDD starts here)

**Files:**
- Create: `src/test/setup.ts`
- Modify: `vite.config.ts`
- Create: `src/App.test.tsx`
- Modify: `src/App.tsx`

**Step 1: Write failing test**
Create `src/App.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders game root container', () => {
  render(<App />);
  const root = screen.getByTestId('game-root');
  expect(root).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/App.test.tsx`
Expected: FAIL (no element with data-testid="game-root")

**Step 3: Add Vitest config + setup**
Modify `vite.config.ts`:
```ts
/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts']
  }
});
```

Create `src/test/setup.ts`:
```ts
import '@testing-library/jest-dom';
```

**Step 4: Minimal implementation**
Modify `src/App.tsx`:
```tsx
export default function App() {
  return <div data-testid="game-root" style={{ width: '100vw', height: '100vh' }} />;
}
```

**Step 5: Run test to verify it passes**
Run: `npm run test -- src/App.test.tsx`
Expected: PASS

**Step 6: Commit**
```bash
git add src/App.tsx src/App.test.tsx src/test/setup.ts vite.config.ts

git commit -m "test: add App root container"
```

---

### Task 3: Playwright Setup + Canvas Smoke Test

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/e2e/smoke.spec.ts`
- Modify: `package.json`
- Modify: `src/App.tsx`
- Create: `src/game/renderer.ts`

**Step 1: Write failing Playwright test**
Create `tests/e2e/smoke.spec.ts`:
```ts
import { test, expect } from '@playwright/test';

test('renders game canvas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#game-canvas')).toBeVisible();
});
```

**Step 2: Add Playwright config**
Create `playwright.config.ts`:
```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: {
    command: 'npm run preview',
    port: 4173,
    reuseExistingServer: true
  }
});
```

**Step 3: Run test to verify it fails**
Run: `npm run build && npm run test:e2e`
Expected: FAIL (no #game-canvas)

**Step 4: Minimal implementation (three.js renderer attach)**
Create `src/game/renderer.ts`:
```ts
import * as THREE from 'three';

export function initRenderer(container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.domElement.id = 'game-canvas';
  container.appendChild(renderer.domElement);
  return renderer;
}
```

Modify `src/App.tsx`:
```tsx
import { useEffect, useRef } from 'react';
import { initRenderer } from './game/renderer';

export default function App() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    initRenderer(ref.current);
  }, []);

  return (
    <div
      data-testid="game-root"
      ref={ref}
      style={{ width: '100vw', height: '100vh' }}
    />
  );
}
```

**Step 5: Run test to verify it passes**
Run: `npm run build && npm run test:e2e`
Expected: PASS

**Step 6: Commit**
```bash
git add src/App.tsx src/game/renderer.ts playwright.config.ts tests/e2e/smoke.spec.ts

git commit -m "test: add playwright smoke test for canvas"
```

---

### Task 4: ECS Core + Fixed-Step Loop

**Files:**
- Create: `src/game/ecs.ts`
- Create: `src/game/loop.ts`
- Create: `src/game/loop.test.ts`

**Step 1: Write failing test**
Create `src/game/loop.test.ts`:
```ts
import { createFixedStepLoop } from './loop';

test('fixed-step loop accumulates and ticks at 60hz', () => {
  const ticks: number[] = [];
  const loop = createFixedStepLoop((dt) => ticks.push(dt));

  loop.step(1 / 30); // 33ms
  expect(ticks.length).toBe(2); // two 16.6ms ticks
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/loop.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/loop.ts`:
```ts
export function createFixedStepLoop(onTick: (dt: number) => void, hz = 60) {
  const dt = 1 / hz;
  let accumulator = 0;

  return {
    step(deltaSeconds: number) {
      accumulator += deltaSeconds;
      while (accumulator >= dt) {
        onTick(dt);
        accumulator -= dt;
      }
    }
  };
}
```

Create `src/game/ecs.ts`:
```ts
import { createWorld } from 'bitecs';

export function createEcsWorld() {
  return createWorld();
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/loop.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/loop.ts src/game/ecs.ts src/game/loop.test.ts

git commit -m "test: add fixed-step loop"
```

---

### Task 5: Maze Layout + Validation

**Files:**
- Create: `src/game/maze/layout.ts`
- Create: `src/game/maze/validate.ts`
- Create: `src/game/maze/validate.test.ts`

**Step 1: Write failing test**
Create `src/game/maze/validate.test.ts`:
```ts
import { MAZE_LAYOUT } from './layout';
import { validateMaze } from './validate';

test('maze is valid and all pellets reachable', () => {
  const result = validateMaze(MAZE_LAYOUT);
  expect(result.ok).toBe(true);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/maze/validate.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/maze/layout.ts`:
```ts
export const MAZE_LAYOUT = [
  '###################',
  '#.......#........#',
  '#.###.###.###.###.#',
  '#o###.###.###.###o#',
  '#.................#',
  '#.###.#.#####.#.###',
  '#.....#...#...#....',
  '#####.### # ###.###',
  '    #.#   G   #.#  ',
  '#####.# ##### #.###',
  '#.........#........',
  '#.###.###.###.###.#',
  '#o..#.....P.....#o#',
  '###.#.#.#####.#.#.#',
  '#.....#...#...#....',
  '#.######### ########',
  '#.................#',
  '###################'
];
```

Create `src/game/maze/validate.ts`:
```ts
export function validateMaze(layout: string[]) {
  const rows = layout.length;
  const cols = Math.max(...layout.map((r) => r.length));
  const walkable = (r: number, c: number) => {
    const ch = layout[r]?.[c] ?? ' ';
    return ch !== '#';
  };

  let start: [number, number] | null = null;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (layout[r]?.[c] === 'P') start = [r, c];
    }
  }
  if (!start) return { ok: false, reason: 'no start' };

  const queue: [number, number][] = [start];
  const visited = new Set<string>([start.join(',')]);
  while (queue.length) {
    const [r, c] = queue.shift()!;
    for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nr = r + dr, nc = c + dc;
      const key = `${nr},${nc}`;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
      if (!walkable(nr, nc) || visited.has(key)) continue;
      visited.add(key);
      queue.push([nr, nc]);
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = layout[r]?.[c] ?? ' ';
      if (ch === '.' || ch === 'o') {
        if (!visited.has(`${r},${c}`)) return { ok: false, reason: 'unreachable pellet' };
      }
    }
  }

  return { ok: true };
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/maze/validate.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/maze/layout.ts src/game/maze/validate.ts src/game/maze/validate.test.ts

git commit -m "test: add maze validation"
```

---

### Task 6: Rapier Physics World (wall colliders from layout)

**Files:**
- Create: `src/game/physics/colliders.ts`
- Create: `src/game/physics/colliders.test.ts`

**Step 1: Write failing test**
Create `src/game/physics/colliders.test.ts`:
```ts
import { buildWallColliders } from './colliders';
import { MAZE_LAYOUT } from '../maze/layout';

test('buildWallColliders returns at least one wall', () => {
  const walls = buildWallColliders(MAZE_LAYOUT);
  expect(walls.length).toBeGreaterThan(0);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/physics/colliders.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/physics/colliders.ts`:
```ts
export type WallCollider = { x: number; z: number; w: number; h: number };

export function buildWallColliders(layout: string[]): WallCollider[] {
  const walls: WallCollider[] = [];
  for (let r = 0; r < layout.length; r++) {
    for (let c = 0; c < layout[r].length; c++) {
      if (layout[r][c] === '#') {
        walls.push({ x: c, z: r, w: 1, h: 1 });
      }
    }
  }
  return walls;
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/physics/colliders.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/physics/colliders.ts src/game/physics/colliders.test.ts

git commit -m "test: add wall collider generation"
```

---

### Task 7: Procedural Meshes (Pac-Man + Ghost)

**Files:**
- Create: `src/game/meshes/pacman.ts`
- Create: `src/game/meshes/ghost.ts`
- Create: `src/game/meshes/meshes.test.ts`

**Step 1: Write failing test**
Create `src/game/meshes/meshes.test.ts`:
```ts
import { createPacmanMesh } from './pacman';
import { createGhostMesh } from './ghost';

const pac = createPacmanMesh();
const ghost = createGhostMesh(0xff0000);

test('pacman mesh has geometry and material', () => {
  expect(pac.geometry).toBeDefined();
  expect(pac.material).toBeDefined();
});

test('ghost mesh uses provided color', () => {
  // @ts-expect-error material is MeshStandardMaterial
  expect(ghost.material.color.getHex()).toBe(0xff0000);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/meshes/meshes.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/meshes/pacman.ts`:
```ts
import * as THREE from 'three';

export function createPacmanMesh() {
  const geometry = new THREE.SphereGeometry(0.45, 64, 64);
  const material = new THREE.MeshStandardMaterial({ color: 0xffd300 });
  const mesh = new THREE.Mesh(geometry, material);
  return mesh;
}
```

Create `src/game/meshes/ghost.ts`:
```ts
import * as THREE from 'three';

export function createGhostMesh(color: number) {
  const geometry = new THREE.SphereGeometry(0.4, 48, 48);
  const material = new THREE.MeshStandardMaterial({ color });
  return new THREE.Mesh(geometry, material);
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/meshes/meshes.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/meshes/pacman.ts src/game/meshes/ghost.ts src/game/meshes/meshes.test.ts

git commit -m "test: add procedural pacman and ghost meshes"
```

---

### Task 8: Input Mapping (keyboard + swipe) and Movement Helpers

**Files:**
- Create: `src/game/input/keyboard.ts`
- Create: `src/game/input/swipe.ts`
- Create: `src/game/input/input.test.ts`

**Step 1: Write failing test**
Create `src/game/input/input.test.ts`:
```ts
import { keyToDir } from './keyboard';
import { swipeToDir } from './swipe';

test('keyToDir maps ArrowUp to north', () => {
  expect(keyToDir('ArrowUp')).toEqual({ x: 0, z: -1 });
});

test('swipeToDir maps right swipe to east', () => {
  expect(swipeToDir(50, 5)).toEqual({ x: 1, z: 0 });
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/input/input.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/input/keyboard.ts`:
```ts
export function keyToDir(key: string) {
  switch (key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      return { x: 0, z: -1 };
    case 'ArrowDown':
    case 's':
    case 'S':
      return { x: 0, z: 1 };
    case 'ArrowLeft':
    case 'a':
    case 'A':
      return { x: -1, z: 0 };
    case 'ArrowRight':
    case 'd':
    case 'D':
      return { x: 1, z: 0 };
    default:
      return { x: 0, z: 0 };
  }
}
```

Create `src/game/input/swipe.ts`:
```ts
export function swipeToDir(dx: number, dy: number) {
  if (Math.abs(dx) > Math.abs(dy)) {
    return { x: dx > 0 ? 1 : -1, z: 0 };
  }
  return { x: 0, z: dy > 0 ? 1 : -1 };
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/input/input.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/input/keyboard.ts src/game/input/swipe.ts src/game/input/input.test.ts

git commit -m "test: add keyboard and swipe input mapping"
```

---

### Task 9: Pellet + Energizer Scoring Logic

**Files:**
- Create: `src/game/score/score.ts`
- Create: `src/game/score/score.test.ts`

**Step 1: Write failing test**
Create `src/game/score/score.test.ts`:
```ts
import { applyPellet } from './score';

test('pellet adds 10 points', () => {
  expect(applyPellet(0)).toBe(10);
});

test('energizer adds 50 points', () => {
  expect(applyPellet(0, true)).toBe(50);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/score/score.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/score/score.ts`:
```ts
export function applyPellet(score: number, energizer = false) {
  return score + (energizer ? 50 : 10);
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/score/score.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/score/score.ts src/game/score/score.test.ts

git commit -m "test: add pellet scoring"
```

---

### Task 10: Ghost AI Mode Timing Helpers

**Files:**
- Create: `src/game/ai/timing.ts`
- Create: `src/game/ai/timing.test.ts`

**Step 1: Write failing test**
Create `src/game/ai/timing.test.ts`:
```ts
import { nextMode } from './timing';

test('scatter transitions to chase after timer', () => {
  expect(nextMode('scatter', 8.0)).toBe('chase');
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/ai/timing.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/ai/timing.ts`:
```ts
export type GhostMode = 'scatter' | 'chase' | 'frightened' | 'eaten';

export function nextMode(mode: GhostMode, elapsed: number): GhostMode {
  if (mode === 'scatter' && elapsed >= 7.0) return 'chase';
  if (mode === 'chase' && elapsed >= 20.0) return 'scatter';
  return mode;
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/ai/timing.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/ai/timing.ts src/game/ai/timing.test.ts

git commit -m "test: add ghost mode timing"
```

---

### Task 11: Playwright HUD Check (In-World Signage)

**Files:**
- Modify: `tests/e2e/smoke.spec.ts`
- Modify: `src/App.tsx`

**Step 1: Write failing test**
Append to `tests/e2e/smoke.spec.ts`:
```ts
test('score HUD is visible', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-hud="score"]')).toBeVisible();
});
```

**Step 2: Run test to verify it fails**
Run: `npm run build && npm run test:e2e`
Expected: FAIL (no [data-hud="score"])

**Step 3: Minimal implementation**
Modify `src/App.tsx` to include a simple HUD placeholder:
```tsx
return (
  <div
    data-testid="game-root"
    ref={ref}
    style={{ width: '100vw', height: '100vh' }}
  >
    <div data-hud="score" style={{ position: 'absolute', top: 12, left: 12 }}>Score 0</div>
  </div>
);
```

**Step 4: Run test to verify it passes**
Run: `npm run build && npm run test:e2e`
Expected: PASS

**Step 5: Commit**
```bash
git add src/App.tsx tests/e2e/smoke.spec.ts

git commit -m "test: add HUD smoke check"
```

---

### Task 12: Integration Milestone (hook ECS loop to renderer)

**Files:**
- Modify: `src/game/renderer.ts`
- Modify: `src/App.tsx`
- Create: `src/game/runner.ts`
- Create: `src/game/runner.test.ts`

**Step 1: Write failing test**
Create `src/game/runner.test.ts`:
```ts
import { createGameRunner } from './runner';

test('runner exposes start and stop', () => {
  const runner = createGameRunner();
  expect(typeof runner.start).toBe('function');
  expect(typeof runner.stop).toBe('function');
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/runner.test.ts`
Expected: FAIL

**Step 3: Minimal implementation**
Create `src/game/runner.ts`:
```ts
import * as THREE from 'three';

export function createGameRunner() {
  let running = false;
  let rafId = 0;

  return {
    start(scene: THREE.Scene, camera: THREE.Camera, renderer: THREE.WebGLRenderer) {
      if (running) return;
      running = true;
      const loop = () => {
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(loop);
      };
      loop();
    },
    stop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(rafId);
    }
  };
}
```

Modify `src/game/renderer.ts` to expose scene/camera:
```ts
import * as THREE from 'three';

export function initRenderer(container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.domElement.id = 'game-canvas';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 10, 10);
  camera.lookAt(0, 0, 0);

  container.appendChild(renderer.domElement);
  return { renderer, scene, camera };
}
```

Modify `src/App.tsx`:
```tsx
import { createGameRunner } from './game/runner';
import { initRenderer } from './game/renderer';

useEffect(() => {
  if (!ref.current) return;
  const { renderer, scene, camera } = initRenderer(ref.current);
  const runner = createGameRunner();
  runner.start(scene, camera, renderer);
  return () => runner.stop();
}, []);
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/runner.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/runner.ts src/game/runner.test.ts src/game/renderer.ts src/App.tsx

git commit -m "test: add game runner hook"
```

---

## Notes / Follow-ups
- Once the skeleton is in place, continue TDD for: physics integration, movement systems, pellet collisions, ghost AI steering, in-world HUD meshes, WebAudio synths, and glTF export tooling.
- Keep Playwright smoke tests updated for key UX behaviors (canvas renders, score updates, death resets).


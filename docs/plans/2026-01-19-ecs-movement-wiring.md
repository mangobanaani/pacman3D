# ECS Movement Wiring Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Wire hybrid movement and camera helpers into an ECS-driven update loop so Pac-Man movement and camera follow run each tick.

**Architecture:** Define core ECS components and a player entity, add movement and camera systems that use existing helpers (`steerPlayer`, `computeFollowCamera`), then hook them into `initGameSystems` and the render loop with an `onFrame` callback.

**Tech Stack:** TypeScript, bitecs, Vitest, three.js, @dimforge/rapier3d-compat.

---

### Task 1: ECS Components + Player Entity

**Files:**
- Create: `src/game/components.ts`
- Create: `src/game/entities/player.ts`
- Create: `src/game/entities/player.test.ts`

**Step 1: Write the failing test**
Create `src/game/entities/player.test.ts`:
```ts
import { createEcsWorld } from '../ecs';
import { createPlayerEntity } from './player';
import { DesiredDirection, Direction, Player, Speed } from '../components';

test('createPlayerEntity registers player with defaults', () => {
  const world = createEcsWorld();
  const player = createPlayerEntity(world, { x: 1, z: 2, speed: 2 });

  expect(Player.eid).toBeDefined();
  expect(Direction.x[player]).toBe(1);
  expect(Direction.z[player]).toBe(0);
  expect(DesiredDirection.x[player]).toBe(1);
  expect(DesiredDirection.z[player]).toBe(0);
  expect(Speed.value[player]).toBe(2);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/entities/player.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/components.ts`:
```ts
import { defineComponent, Types } from 'bitecs';

export const Position = defineComponent({ x: Types.f32, z: Types.f32 });
export const Direction = defineComponent({ x: Types.f32, z: Types.f32 });
export const DesiredDirection = defineComponent({ x: Types.f32, z: Types.f32 });
export const Speed = defineComponent({ value: Types.f32 });
export const Player = defineComponent();
export const CameraTarget = defineComponent();
```

Create `src/game/entities/player.ts`:
```ts
import { addComponent, addEntity } from 'bitecs';
import type { IWorld } from 'bitecs';
import { DesiredDirection, Direction, Player, Position, Speed } from '../components';

export function createPlayerEntity(
  world: IWorld,
  options: { x: number; z: number; speed: number }
) {
  const entity = addEntity(world);
  addComponent(world, Player, entity);
  addComponent(world, Position, entity);
  addComponent(world, Direction, entity);
  addComponent(world, DesiredDirection, entity);
  addComponent(world, Speed, entity);

  Position.x[entity] = options.x;
  Position.z[entity] = options.z;
  Direction.x[entity] = 1;
  Direction.z[entity] = 0;
  DesiredDirection.x[entity] = 1;
  DesiredDirection.z[entity] = 0;
  Speed.value[entity] = options.speed;

  return entity;
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/entities/player.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/components.ts src/game/entities/player.ts src/game/entities/player.test.ts
git commit -m "test: add ecs components and player entity"
```

---

### Task 2: Movement System (Hybrid Snap + Rapier)

**Files:**
- Create: `src/game/systems/movement.ts`
- Create: `src/game/systems/movement.test.ts`

**Step 1: Write the failing test**
Create `src/game/systems/movement.test.ts`:
```ts
import { createEcsWorld } from '../ecs';
import { createPlayerEntity } from '../entities/player';
import { DesiredDirection, Direction } from '../components';
import { createMovementSystem } from './movement';
import { initRapier } from '../physics/rapier';
import { createPlayerBody } from '../physics/player';

const layout = [
  '#####',
  '#...#',
  '#...#',
  '#...#',
  '#####'
];

test('movement system steers player and updates direction', async () => {
  const ecs = createEcsWorld();
  const player = createPlayerEntity(ecs, { x: 2, z: 2, speed: 2 });
  DesiredDirection.x[player] = 0;
  DesiredDirection.z[player] = -1;

  const RAPIER = await initRapier();
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  const body = createPlayerBody(world, { x: 2.05, y: 0, z: 2.05 });
  const bodies = new Map<number, RAPIER.RigidBody>([[player, body]]);

  const step = createMovementSystem({ ecs, world, layout, bodies, snapThreshold: 0.2 });
  step();

  expect(Direction.x[player]).toBe(0);
  expect(Direction.z[player]).toBe(-1);
  const vel = body.linvel();
  expect(vel.z).toBeCloseTo(-2, 3);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/systems/movement.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/systems/movement.ts`:
```ts
import { defineQuery } from 'bitecs';
import type { IWorld } from 'bitecs';
import type RAPIER from '@dimforge/rapier3d-compat';
import { DesiredDirection, Direction, Player, Position, Speed } from '../components';
import { steerPlayer } from '../physics/playerMovement';

type MovementState = {
  ecs: IWorld;
  world: RAPIER.World;
  layout: string[];
  bodies: Map<number, RAPIER.RigidBody>;
  snapThreshold?: number;
};

export function createMovementSystem(state: MovementState) {
  const query = defineQuery([Player, Direction, DesiredDirection, Speed]);
  const snapThreshold = state.snapThreshold ?? 0.2;

  return () => {
    const entities = query(state.ecs);
    for (const entity of entities) {
      const body = state.bodies.get(entity);
      if (!body) continue;
      const currentDir = { x: Direction.x[entity], z: Direction.z[entity] };
      const desiredDir = { x: DesiredDirection.x[entity], z: DesiredDirection.z[entity] };
      const speed = Speed.value[entity];
      const nextDir = steerPlayer(
        body,
        state.layout,
        currentDir,
        desiredDir,
        speed,
        snapThreshold
      );
      Direction.x[entity] = nextDir.x;
      Direction.z[entity] = nextDir.z;
      const pos = body.translation();
      Position.x[entity] = pos.x;
      Position.z[entity] = pos.z;
    }
    state.world.step();
  };
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/systems/movement.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/systems/movement.ts src/game/systems/movement.test.ts
git commit -m "test: add ecs movement system"
```

---

### Task 3: Camera Follow System

**Files:**
- Create: `src/game/systems/camera.ts`
- Create: `src/game/systems/camera.test.ts`

**Step 1: Write the failing test**
Create `src/game/systems/camera.test.ts`:
```ts
import { createEcsWorld } from '../ecs';
import { createPlayerEntity } from '../entities/player';
import { Direction, Position } from '../components';
import { createCameraSystem } from './camera';

class CameraStub {
  position = { set: vi.fn() };
  lookAt = vi.fn();
}

test('camera system sets camera position based on player', () => {
  const ecs = createEcsWorld();
  const player = createPlayerEntity(ecs, { x: 0, z: 0, speed: 2 });
  Position.x[player] = 0;
  Position.z[player] = 0;
  Direction.x[player] = 0;
  Direction.z[player] = 1;

  const camera = new CameraStub();
  const step = createCameraSystem(camera, ecs, player, { distance: 5, height: 10 });
  step();

  expect(camera.position.set).toHaveBeenCalledWith(0, 10, -5);
  expect(camera.lookAt).toHaveBeenCalledWith(0, 0, 0);
});
```

**Step 2: Run test to verify it fails**
Run: `npm run test -- src/game/systems/camera.test.ts`
Expected: FAIL (module not found)

**Step 3: Minimal implementation**
Create `src/game/systems/camera.ts`:
```ts
import type { IWorld } from 'bitecs';
import { computeFollowCamera } from '../camera/follow';
import { Direction, Position } from '../components';

type CameraLike = {
  position: { set: (x: number, y: number, z: number) => void };
  lookAt: (x: number, y: number, z: number) => void;
};

export function createCameraSystem(
  camera: CameraLike,
  ecs: IWorld,
  target: number,
  options?: { distance?: number; height?: number }
) {
  return () => {
    const targetPos = {
      x: Position.x[target],
      y: 0,
      z: Position.z[target]
    };
    const dir = { x: Direction.x[target], z: Direction.z[target] };
    const result = computeFollowCamera(targetPos, dir, options);
    camera.position.set(result.position.x, result.position.y, result.position.z);
    camera.lookAt(result.lookAt.x, result.lookAt.y, result.lookAt.z);
  };
}
```

**Step 4: Run test to verify it passes**
Run: `npm run test -- src/game/systems/camera.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/systems/camera.ts src/game/systems/camera.test.ts
git commit -m "test: add ecs camera follow system"
```

---

### Task 4: Runtime Wiring (Setup + Runner + App)

**Files:**
- Create: `src/game/input/controls.ts`
- Create: `src/game/input/controls.test.ts`
- Modify: `src/game/runner.ts`
- Modify: `src/game/runner.test.ts`
- Modify: `src/game/setup.ts`
- Modify: `src/game/setup.test.ts`
- Modify: `src/App.tsx`

**Step 1: Write failing tests**
Create `src/game/input/controls.test.ts`:
```ts
import { attachKeyboardControls } from './controls';

function dispatchKey(key: string) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key }));
}

test('attachKeyboardControls calls handler with mapped dir', () => {
  const calls: { x: number; z: number }[] = [];
  const detach = attachKeyboardControls((dir) => calls.push(dir));
  dispatchKey('ArrowUp');
  detach();

  expect(calls[0]).toEqual({ x: 0, z: -1 });
});

test('detach stops further calls', () => {
  const calls: { x: number; z: number }[] = [];
  const detach = attachKeyboardControls((dir) => calls.push(dir));
  detach();
  dispatchKey('ArrowRight');

  expect(calls.length).toBe(0);
});
```

Update `src/game/runner.test.ts`:
```ts
import { createGameRunner } from './runner';
import { vi } from 'vitest';

test('runner exposes start and stop', () => {
  const runner = createGameRunner();
  expect(typeof runner.start).toBe('function');
  expect(typeof runner.stop).toBe('function');
});

test('runner calls onFrame callback', () => {
  const runner = createGameRunner();
  const onFrame = vi.fn();
  const renderer = { render: vi.fn() } as unknown as { render: () => void };
  const scene = {} as unknown;
  const camera = {} as unknown;

  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => undefined);

  runner.start(scene, camera, renderer as any, onFrame);

  expect(onFrame).toHaveBeenCalled();
});
```

Update `src/game/setup.test.ts`:
```ts
import { initGameSystems } from './setup';

test('initGameSystems returns update and input setters', async () => {
  const systems = await initGameSystems();
  expect(typeof systems.update).toBe('function');
  expect(typeof systems.setDesiredDir).toBe('function');
});
```

**Step 2: Run tests to verify they fail**
Run: `npm run test -- src/game/input/controls.test.ts src/game/runner.test.ts src/game/setup.test.ts`
Expected: FAIL (missing exports, signature mismatches)

**Step 3: Minimal implementation**
Create `src/game/input/controls.ts`:
```ts
import { keyToDir } from './keyboard';

export function attachKeyboardControls(onDir: (dir: { x: number; z: number }) => void) {
  const handler = (event: KeyboardEvent) => {
    onDir(keyToDir(event.key));
  };
  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}
```

Modify `src/game/runner.ts`:
```ts
export function createGameRunner() {
  let running = false;
  let rafId = 0;
  let last = 0;

  return {
    start(scene: THREE.Scene, camera: THREE.Camera, renderer: THREE.WebGLRenderer, onFrame?: (dt: number) => void) {
      if (running) return;
      running = true;
      last = performance.now();
      const loop = (now = performance.now()) => {
        const dt = (now - last) / 1000;
        last = now;
        onFrame?.(dt);
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(loop);
      };
      loop();
    },
    stop() { ... }
  };
}
```

Modify `src/game/setup.ts`:
```ts
import { createEcsWorld } from './ecs';
import { createPlayerEntity } from './entities/player';
import { createMovementSystem } from './systems/movement';
import { createCameraSystem } from './systems/camera';
import { DesiredDirection } from './components';

export async function initGameSystems(camera?: { position: { set: (x: number, y: number, z: number) => void }; lookAt: (x: number, y: number, z: number) => void }) {
  const ecs = createEcsWorld();
  const { world, walls } = await createPhysicsWorld(MAZE_LAYOUT);
  const playerBody = createPlayerBody(world, { x: 1, y: 0, z: 1 });
  const player = createPlayerEntity(ecs, { x: 1, z: 1, speed: 2 });
  const bodies = new Map([[player, playerBody]]);

  const move = createMovementSystem({ ecs, world, layout: MAZE_LAYOUT, bodies, snapThreshold: 0.2 });
  const cam = camera ? createCameraSystem(camera, ecs, player) : null;

  return {
    world,
    walls,
    player,
    update() {
      move();
      cam?.();
    },
    setDesiredDir(dir: { x: number; z: number }) {
      DesiredDirection.x[player] = dir.x;
      DesiredDirection.z[player] = dir.z;
    }
  };
}
```

Modify `src/App.tsx`:
```tsx
useEffect(() => {
  if (!ref.current) return;
  const { renderer, scene, camera } = initRenderer(ref.current);
  const runner = createGameRunner();
  let detach: (() => void) | null = null;

  void initGameSystems(camera).then((systems) => {
    detach = attachKeyboardControls((dir) => systems.setDesiredDir(dir));
    runner.start(scene, camera, renderer, () => systems.update());
  });

  return () => {
    detach?.();
    runner.stop();
  };
}, []);
```

**Step 4: Run tests to verify they pass**
Run: `npm run test -- src/game/input/controls.test.ts src/game/runner.test.ts src/game/setup.test.ts`
Expected: PASS

**Step 5: Commit**
```bash
git add src/game/input/controls.ts src/game/input/controls.test.ts src/game/runner.ts src/game/runner.test.ts src/game/setup.ts src/game/setup.test.ts src/App.tsx
git commit -m "test: wire ecs systems into runtime"
```

---

## Notes / Follow-ups
- Consider using `createFixedStepLoop` in the runner for deterministic updates.
- Add swipe controls via `attachSwipeControls` once the keyboard flow is stable.

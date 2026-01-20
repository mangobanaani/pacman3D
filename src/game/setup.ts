import * as THREE from 'three';
import { createEcsWorld } from './ecs';
import { createPlayerEntity } from './entities/player';
import { createGhostEntity } from './entities/ghost';
import { createMovementSystem } from './systems/movement';
import { createGhostMovementSystem } from './systems/ghostMovement';
import { createCameraSystem } from './systems/camera';
import { DesiredDirection, Direction, Position, Speed } from './components';
import { createPacmanMesh } from './meshes/pacman';
import { createGhostMesh } from './meshes/ghost';
import { generateMaze } from './maze/generate';
import { isWalkable } from './maze/grid';

const GHOST_COLORS = [0xff0000, 0xffb8ff, 0x00ffff, 0xffb852]; // Blinky, Pinky, Inky, Clyde
const MAZE_WIDTH = 19;
const MAZE_HEIGHT = 17;

type CameraLike = {
  position: { set: (x: number, y: number, z: number) => void };
  lookAt: (x: number, y: number, z: number) => void;
};

function findStartPosition(layout: string[], char: string): { x: number; z: number } {
  for (let r = 0; r < layout.length; r++) {
    const c = layout[r].indexOf(char);
    if (c !== -1) return { x: c + 0.5, z: r + 0.5 };
  }
  return { x: 1.5, z: 1.5 };
}

export async function initGameSystems(camera?: CameraLike, scene?: THREE.Scene) {
  const ecs = createEcsWorld();

  // Generate initial maze (fixed seed for consistent testing)
  let currentLayout = generateMaze({ width: MAZE_WIDTH, height: MAZE_HEIGHT, seed: 42 });
  let level = 1;

  const startPos = findStartPosition(currentLayout, 'P');
  const player = createPlayerEntity(ecs, { x: startPos.x, z: startPos.z, speed: 5 });

  let pacmanMesh: THREE.Mesh | null = null;
  let score = 0;
  let powerModeEndTime = 0;
  let gameOver = false;
  const BASE_SPEED = 5;
  const POWER_SPEED = 10;
  const GHOST_SPEED = 4.5;
  const POWER_DURATION_MS = 15000;

  // Track all scene objects for cleanup
  const pellets = new Map<string, { mesh: THREE.Mesh; points: number; isPower: boolean }>();
  const mazeMeshes: THREE.Object3D[] = [];
  const ghostMeshes: THREE.Mesh[] = [];
  const ghostEntities: number[] = [];

  const pelletKey = (x: number, z: number) => `${x},${z}`;

  // Shared geometries and materials
  const pelletGeo = new THREE.SphereGeometry(0.1, 16, 16);
  const pelletMat = new THREE.MeshStandardMaterial({ color: 0xffff00 });
  const powerPelletGeo = new THREE.SphereGeometry(0.25, 16, 16);
  const powerPelletMat = new THREE.MeshStandardMaterial({ color: 0xffff00, emissive: 0xffff00, emissiveIntensity: 0.5 });
  const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x2121de, emissive: 0x1111aa, emissiveIntensity: 0.3 });

  function buildMaze(layout: string[]) {
    if (!scene) return;

    // Clear existing maze objects
    for (const obj of mazeMeshes) {
      scene.remove(obj);
    }
    mazeMeshes.length = 0;

    // Clear existing pellets
    for (const p of pellets.values()) {
      scene.remove(p.mesh);
    }
    pellets.clear();

    // Clear existing ghosts
    for (const g of ghostMeshes) {
      scene.remove(g);
    }
    ghostMeshes.length = 0;

    // Build walls
    for (let z = 0; z < layout.length; z++) {
      for (let x = 0; x < layout[z].length; x++) {
        if (layout[z][x] === '#') {
          const geo = new THREE.BoxGeometry(1, 0.8, 1);
          const mesh = new THREE.Mesh(geo, wallMaterial);
          mesh.position.set(x + 0.5, 0.4, z + 0.5);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          scene.add(mesh);
          mazeMeshes.push(mesh);
        }
      }
    }
    // Build floor
    const floorGeo = new THREE.PlaneGeometry(layout[0].length, layout.length);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0a0a1a, side: THREE.DoubleSide });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(layout[0].length / 2, 0, layout.length / 2);
    floor.receiveShadow = true;
    scene.add(floor);
    mazeMeshes.push(floor);

    // Add pellets
    for (let r = 0; r < layout.length; r++) {
      for (let c = 0; c < layout[r].length; c++) {
        const ch = layout[r][c];
        if (ch === '.' || ch === 'G') {
          // Regular pellet (not at player spawn)
          const pellet = new THREE.Mesh(pelletGeo, pelletMat);
          pellet.position.set(c + 0.5, 0.2, r + 0.5);
          scene.add(pellet);
          pellets.set(pelletKey(c, r), { mesh: pellet, points: 10, isPower: false });
        } else if (ch === 'o') {
          const powerPellet = new THREE.Mesh(powerPelletGeo, powerPelletMat);
          powerPellet.position.set(c + 0.5, 0.3, r + 0.5);
          scene.add(powerPellet);
          pellets.set(pelletKey(c, r), { mesh: powerPellet, points: 50, isPower: true });
        }
      }
    }

    // Add ghosts at 'G' position - spread them in adjacent walkable cells
    const ghostSpawn = findStartPosition(layout, 'G');
    const ghostGrid = { x: Math.floor(ghostSpawn.x), z: Math.floor(ghostSpawn.z) };
    ghostEntities.length = 0;

    // Find walkable cells near ghost spawn for each ghost
    const spawnOffsets = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0]];
    let spawnIndex = 0;

    for (let i = 0; i < GHOST_COLORS.length; i++) {
      // Find a valid spawn position
      let gx = ghostGrid.x + 0.5;
      let gz = ghostGrid.z + 0.5;

      for (let j = spawnIndex; j < spawnOffsets.length; j++) {
        const [ox, oz] = spawnOffsets[j];
        const checkX = ghostGrid.x + ox;
        const checkZ = ghostGrid.z + oz;
        if (isWalkable(layout, checkX, checkZ)) {
          gx = checkX + 0.5;
          gz = checkZ + 0.5;
          spawnIndex = j + 1;
          break;
        }
      }

      // Create ghost entity with layout for valid initial direction
      const entity = createGhostEntity(ecs, { x: gx, z: gz, speed: GHOST_SPEED }, layout);
      ghostEntities.push(entity);

      // Create ghost mesh at entity's centered position
      const ghost = createGhostMesh(GHOST_COLORS[i]);
      ghost.position.set(Position.x[entity], 0.4, Position.z[entity]);
      scene.add(ghost);
      ghostMeshes.push(ghost);
    }
  }

  function resetPlayerPosition(layout: string[]) {
    const pos = findStartPosition(layout, 'P');
    Position.x[player] = pos.x;
    Position.z[player] = pos.z;
    Direction.x[player] = 0;
    Direction.z[player] = 0;
    DesiredDirection.x[player] = 0;
    DesiredDirection.z[player] = 0;
    if (pacmanMesh) {
      pacmanMesh.position.x = pos.x;
      pacmanMesh.position.z = pos.z;
    }
  }

  function startNewLevel() {
    level++;
    // Use level as seed for reproducible mazes
    currentLayout = generateMaze({ width: MAZE_WIDTH, height: MAZE_HEIGHT, seed: 42 + level });
    buildMaze(currentLayout);
    resetPlayerPosition(currentLayout);
    // Update movement systems with new layout
    moveSystem.setLayout(currentLayout);
    ghostMoveSystem.setLayout(currentLayout);
  }

  // Build initial maze
  if (scene) {
    buildMaze(currentLayout);

    pacmanMesh = createPacmanMesh();
    pacmanMesh.position.set(startPos.x, 0.45, startPos.z);
    scene.add(pacmanMesh);
  }

  const moveSystem = createMovementSystem({
    ecs,
    layout: currentLayout,
    snapThreshold: 0.2,
  });
  const ghostMoveSystem = createGhostMovementSystem({
    ecs,
    layout: currentLayout,
  });
  const cam = camera ? createCameraSystem(camera, ecs, player) : null;

  // Eating sound - simple oscillator blop
  let audioCtx: AudioContext | null = null;
  const getAudioContext = () => {
    if (!audioCtx) audioCtx = new AudioContext();
    // Resume if suspended (browser requires user gesture)
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  };

  const playEatSound = () => {
    try {
      const ctx = getAudioContext();
      if (ctx.state !== 'running') return; // Skip if not ready
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch { /* ignore audio errors */ }
  };

  const playLevelUpSound = () => {
    try {
      const ctx = getAudioContext();
      if (ctx.state !== 'running') return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch { /* ignore audio errors */ }
  };

  const playDeathSound = () => {
    try {
      const ctx = getAudioContext();
      if (ctx.state !== 'running') return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch { /* ignore audio errors */ }
  };

  return {
    player,
    update() {
      // Don't update if game over
      if (gameOver) return;

      const now = performance.now();

      // Update speed based on power mode
      const isPowerMode = now < powerModeEndTime;
      Speed.value[player] = isPowerMode ? POWER_SPEED : BASE_SPEED;

      moveSystem();
      ghostMoveSystem();
      cam?.();

      const px = Position.x[player];
      const pz = Position.z[player];

      if (pacmanMesh) {
        pacmanMesh.position.x = px;
        pacmanMesh.position.z = pz;
      }

      // Update ghost mesh positions
      for (let i = 0; i < ghostEntities.length; i++) {
        const entity = ghostEntities[i];
        const mesh = ghostMeshes[i];
        if (mesh) {
          mesh.position.x = Position.x[entity];
          mesh.position.z = Position.z[entity];
        }
      }

      // Check for ghost collision
      for (let i = 0; i < ghostEntities.length; i++) {
        const entity = ghostEntities[i];
        const gx = Position.x[entity];
        const gz = Position.z[entity];
        const dist = Math.sqrt((px - gx) ** 2 + (pz - gz) ** 2);
        if (dist < 0.7) {
          // Ghost caught Pac-Man!
          gameOver = true;
          playDeathSound();
          return;
        }
      }

      // Check for pellet eating
      const gridX = Math.floor(px);
      const gridZ = Math.floor(pz);
      const key = pelletKey(gridX, gridZ);
      const pellet = pellets.get(key);
      if (pellet && scene) {
        scene.remove(pellet.mesh);
        pellets.delete(key);
        score += pellet.points;
        playEatSound();

        // Activate power mode if power pellet
        if (pellet.isPower) {
          powerModeEndTime = now + POWER_DURATION_MS;
        }

        // Check if maze is cleared
        if (pellets.size === 0) {
          playLevelUpSound();
          startNewLevel();
        }
      }
    },
    isGameOver() {
      return gameOver;
    },
    getScore() {
      return score;
    },
    getLevel() {
      return level;
    },
    getPowerTimeLeft() {
      const remaining = powerModeEndTime - performance.now();
      return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
    },
    setDesiredDir(dir: { x: number; z: number }) {
      DesiredDirection.x[player] = dir.x;
      DesiredDirection.z[player] = dir.z;
    },
    rotateCamera(delta: number) {
      cam?.rotate(delta);
    },
    changeCameraHeight(delta: number) {
      cam?.changeHeight(delta);
    },
    getCameraHeading() {
      return cam?.getHeading() ?? 0;
    },
  };
}

export type MazeConfig = {
  width: number;
  height: number;
  seed?: number;
};

// Simple seeded random number generator
function createRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

// Classic Pac-Man style maze - hardcoded for reliability
const CLASSIC_MAZE = [
  '###################',
  '#o.......#.......o#',
  '#.##.###.#.###.##.#',
  '#.................#',
  '#.##.#.#####.#.##.#',
  '#....#...#...#....#',
  '####.###.#.###.####',
  '####.#.......#.####',
  '####.#..G....#.####',
  '#.................#',
  '####.#.#####.#.####',
  '####.#.......#.####',
  '####.#.#####.#.####',
  '#.................#',
  '#.##.###.#.###.##.#',
  '#o.#.....P.....#.o#',
  '###################',
];

export function generateMaze(config: MazeConfig): string[] {
  // Use classic hardcoded maze for reliability
  return [...CLASSIC_MAZE];

  // Initialize grid - all open except borders
  const grid: string[][] = [];
  for (let z = 0; z < h; z++) {
    grid[z] = [];
    for (let x = 0; x < w; x++) {
      if (x === 0 || x === w - 1 || z === 0 || z === h - 1) {
        grid[z][x] = '#';
      } else {
        grid[z][x] = '.';
      }
    }
  }

  // Create Pac-Man style maze with rectangular wall blocks
  // This creates wider corridors (2-3 cells) instead of single-cell passages

  // Add horizontal wall segments
  for (let z = 3; z < h - 3; z += 4) {
    let x = 2;
    while (x < w - 2) {
      const wallLen = 2 + Math.floor(rng() * 4); // Wall length 2-5
      const gapAfter = 2 + Math.floor(rng() * 3); // Gap 2-4

      // Draw wall segment
      for (let i = 0; i < wallLen && x + i < w - 2; i++) {
        grid[z][x + i] = '#';
        // Sometimes extend wall vertically
        if (rng() < 0.4 && z > 2 && z < h - 3) {
          grid[z - 1][x + i] = '#';
        }
        if (rng() < 0.4 && z > 2 && z < h - 3) {
          grid[z + 1][x + i] = '#';
        }
      }
      x += wallLen + gapAfter;
    }
  }

  // Add vertical wall segments
  for (let x = 3; x < w - 3; x += 4) {
    let z = 2;
    while (z < h - 2) {
      const wallLen = 2 + Math.floor(rng() * 3); // Wall length 2-4
      const gapAfter = 2 + Math.floor(rng() * 3); // Gap 2-4

      // Draw wall segment
      for (let i = 0; i < wallLen && z + i < h - 2; i++) {
        grid[z + i][x] = '#';
      }
      z += wallLen + gapAfter;
    }
  }

  // Add some isolated wall blocks for variety
  for (let i = 0; i < (w * h) / 30; i++) {
    const x = 2 + Math.floor(rng() * (w - 4));
    const z = 2 + Math.floor(rng() * (h - 4));
    // Only add if it won't block a corridor
    if (countNeighborWalls(grid, x, z) <= 1 && grid[z][x] === '.') {
      grid[z][x] = '#';
    }
  }

  // Ensure no isolated areas - flood fill check and fix
  ensureConnectivity(grid, w, h);

  // Remove dead ends - ensure every walkable cell has at least 2 exits
  removeDeadEnds(grid, w, h);

  // Place power pellets in corners (find walkable cells near corners)
  placePowerPellet(grid, 1, 1, w, h);
  placePowerPellet(grid, w - 2, 1, w, h);
  placePowerPellet(grid, 1, h - 2, w, h);
  placePowerPellet(grid, w - 2, h - 2, w, h);

  // Place player spawn (center bottom area)
  placeSpawn(grid, Math.floor(w / 2), h - 2, w, h, 'P');

  // Place ghost spawn (center area)
  placeSpawn(grid, Math.floor(w / 2), Math.floor(h / 2), w, h, 'G');

  return grid.map((row) => row.join(''));
}

function countNeighborWalls(grid: string[][], x: number, z: number): number {
  let count = 0;
  if (grid[z - 1]?.[x] === '#') count++;
  if (grid[z + 1]?.[x] === '#') count++;
  if (grid[z]?.[x - 1] === '#') count++;
  if (grid[z]?.[x + 1] === '#') count++;
  return count;
}

function floodFill(grid: string[][], startX: number, startZ: number, w: number, h: number): Set<string> {
  const visited = new Set<string>();
  const queue = [{ x: startX, z: startZ }];
  visited.add(`${startX},${startZ}`);

  while (queue.length > 0) {
    const { x, z } = queue.shift()!;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const nz = z + dz;
      const key = `${nx},${nz}`;
      if (nx > 0 && nx < w - 1 && nz > 0 && nz < h - 1 &&
          grid[nz][nx] !== '#' && !visited.has(key)) {
        visited.add(key);
        queue.push({ x: nx, z: nz });
      }
    }
  }
  return visited;
}

function ensureConnectivity(grid: string[][], w: number, h: number) {
  // Find all open cells
  const allOpen: { x: number; z: number }[] = [];
  for (let z = 1; z < h - 1; z++) {
    for (let x = 1; x < w - 1; x++) {
      if (grid[z][x] !== '#') {
        allOpen.push({ x, z });
      }
    }
  }

  if (allOpen.length === 0) return;

  // Get the main connected region from first open cell
  let mainRegion = floodFill(grid, allOpen[0].x, allOpen[0].z, w, h);

  // Keep connecting isolated regions until everything is connected
  let iterations = 0;
  while (iterations < 100) {
    iterations++;

    // Find an unconnected open cell
    let isolated: { x: number; z: number } | null = null;
    for (const cell of allOpen) {
      if (!mainRegion.has(`${cell.x},${cell.z}`)) {
        isolated = cell;
        break;
      }
    }

    if (!isolated) break; // All connected

    // Carve a path from isolated cell to nearest main region cell
    let cx = isolated.x;
    let cz = isolated.z;

    // Find nearest cell in main region
    let nearest: { x: number; z: number } | null = null;
    let nearestDist = Infinity;
    for (const key of mainRegion) {
      const [mx, mz] = key.split(',').map(Number);
      const dist = Math.abs(mx - cx) + Math.abs(mz - cz);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = { x: mx, z: mz };
      }
    }

    if (!nearest) break;

    // Carve path toward nearest
    while (cx !== nearest.x || cz !== nearest.z) {
      if (cx !== nearest.x) {
        cx += cx < nearest.x ? 1 : -1;
      } else {
        cz += cz < nearest.z ? 1 : -1;
      }
      if (cx > 0 && cx < w - 1 && cz > 0 && cz < h - 1) {
        grid[cz][cx] = '.';
      }
    }

    // Recompute main region after carving
    mainRegion = floodFill(grid, allOpen[0].x, allOpen[0].z, w, h);
  }
}

function countExits(grid: string[][], x: number, z: number): number {
  let count = 0;
  if (grid[z - 1]?.[x] !== '#') count++;
  if (grid[z + 1]?.[x] !== '#') count++;
  if (grid[z]?.[x - 1] !== '#') count++;
  if (grid[z]?.[x + 1] !== '#') count++;
  return count;
}

function removeDeadEnds(grid: string[][], w: number, h: number) {
  // Keep removing dead ends until none remain
  let changed = true;
  let iterations = 0;
  const maxIterations = 100;

  while (changed && iterations < maxIterations) {
    changed = false;
    iterations++;

    for (let z = 1; z < h - 1; z++) {
      for (let x = 1; x < w - 1; x++) {
        // Skip walls
        if (grid[z][x] === '#') continue;

        // Count exits from this cell
        const exits = countExits(grid, x, z);

        // Dead end: only 1 exit - need to open another path
        if (exits === 1) {
          // Find a direction we can open (currently a wall, but leads to open space or another wall we can break through)
          const directions = [
            { dx: 0, dz: -1 }, // North
            { dx: 0, dz: 1 },  // South
            { dx: -1, dz: 0 }, // West
            { dx: 1, dz: 0 },  // East
          ];

          for (const { dx, dz } of directions) {
            const nx = x + dx;
            const nz = z + dz;

            // Skip if out of bounds or already open
            if (nx <= 0 || nx >= w - 1 || nz <= 0 || nz >= h - 1) continue;
            if (grid[nz][nx] !== '#') continue;

            // Check what's beyond the wall
            const beyondX = x + dx * 2;
            const beyondZ = z + dz * 2;

            // If beyond is walkable or is another wall we can break, open this wall
            if (beyondX > 0 && beyondX < w - 1 && beyondZ > 0 && beyondZ < h - 1) {
              if (grid[beyondZ]?.[beyondX] !== '#' || grid[beyondZ]?.[beyondX] === '#') {
                // Open the wall
                grid[nz][nx] = '.';
                changed = true;
                break;
              }
            }
          }
        }
      }
    }
  }

  // Final pass: if any cell still has only 1 exit, force open a wall
  for (let z = 1; z < h - 1; z++) {
    for (let x = 1; x < w - 1; x++) {
      if (grid[z][x] === '#') continue;

      const exits = countExits(grid, x, z);
      if (exits < 2) {
        // Open any adjacent wall that's not on the border
        if (z > 1 && grid[z - 1][x] === '#') { grid[z - 1][x] = '.'; continue; }
        if (z < h - 2 && grid[z + 1][x] === '#') { grid[z + 1][x] = '.'; continue; }
        if (x > 1 && grid[z][x - 1] === '#') { grid[z][x - 1] = '.'; continue; }
        if (x < w - 2 && grid[z][x + 1] === '#') { grid[z][x + 1] = '.'; continue; }
      }
    }
  }
}

function placePowerPellet(grid: string[][], startX: number, startZ: number, w: number, h: number) {
  // Search in expanding squares from the corner
  for (let radius = 0; radius < Math.max(w, h); radius++) {
    for (let dz = -radius; dz <= radius; dz++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const x = startX + dx;
        const z = startZ + dz;
        if (x > 0 && x < w - 1 && z > 0 && z < h - 1 && grid[z][x] === '.') {
          grid[z][x] = 'o';
          return;
        }
      }
    }
  }
}

function placeSpawn(grid: string[][], startX: number, startZ: number, w: number, h: number, char: string) {
  // Search in expanding squares
  for (let radius = 0; radius < Math.max(w, h); radius++) {
    for (let dz = -radius; dz <= radius; dz++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const x = startX + dx;
        const z = startZ + dz;
        if (x > 0 && x < w - 1 && z > 0 && z < h - 1 &&
            (grid[z][x] === '.' || grid[z][x] === 'o')) {
          grid[z][x] = char;
          return;
        }
      }
    }
  }
}

export function countPellets(layout: string[]): number {
  let count = 0;
  for (const row of layout) {
    for (const ch of row) {
      if (ch === '.' || ch === 'o') count++;
    }
  }
  return count;
}

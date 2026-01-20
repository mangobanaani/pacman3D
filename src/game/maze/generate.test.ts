import { generateMaze, countPellets } from './generate';

test('generates maze with correct dimensions', () => {
  const maze = generateMaze({ width: 19, height: 17 });
  expect(maze.length).toBe(17);
  expect(maze[0].length).toBe(19);
});

test('maze has walls on all borders', () => {
  const maze = generateMaze({ width: 15, height: 13 });
  // Top and bottom rows are all walls
  expect(maze[0]).toMatch(/^#+$/);
  expect(maze[maze.length - 1]).toMatch(/^#+$/);
  // Left and right edges are walls
  for (const row of maze) {
    expect(row[0]).toBe('#');
    expect(row[row.length - 1]).toBe('#');
  }
});

test('maze contains player spawn P', () => {
  const maze = generateMaze({ width: 19, height: 17 });
  const hasPlayer = maze.some((row) => row.includes('P'));
  expect(hasPlayer).toBe(true);
});

test('maze contains ghost spawn G', () => {
  const maze = generateMaze({ width: 19, height: 17 });
  const hasGhost = maze.some((row) => row.includes('G'));
  expect(hasGhost).toBe(true);
});

test('maze contains power pellets o', () => {
  const maze = generateMaze({ width: 19, height: 17 });
  const hasPower = maze.some((row) => row.includes('o'));
  expect(hasPower).toBe(true);
});

test('same seed produces same maze', () => {
  const maze1 = generateMaze({ width: 19, height: 17, seed: 12345 });
  const maze2 = generateMaze({ width: 19, height: 17, seed: 12345 });
  expect(maze1).toEqual(maze2);
});

test('different seeds produce different mazes', () => {
  const maze1 = generateMaze({ width: 19, height: 17, seed: 12345 });
  const maze2 = generateMaze({ width: 19, height: 17, seed: 54321 });
  expect(maze1).not.toEqual(maze2);
});

test('countPellets counts dots and power pellets', () => {
  const layout = ['###', '#.#', '#o#', '###'];
  expect(countPellets(layout)).toBe(2);
});

test('no dead ends - every walkable cell has at least 2 exits', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const maze = generateMaze({ width: 19, height: 17, seed });

    for (let z = 1; z < maze.length - 1; z++) {
      for (let x = 1; x < maze[z].length - 1; x++) {
        const ch = maze[z][x];
        if (ch === '#') continue;

        // Count exits
        let exits = 0;
        if (maze[z - 1]?.[x] !== '#') exits++;
        if (maze[z + 1]?.[x] !== '#') exits++;
        if (maze[z]?.[x - 1] !== '#') exits++;
        if (maze[z]?.[x + 1] !== '#') exits++;

        expect(exits).toBeGreaterThanOrEqual(2);
      }
    }
  }
});

test('all open cells are reachable from player spawn', () => {
  // Test multiple random mazes
  for (let seed = 1; seed <= 10; seed++) {
    const maze = generateMaze({ width: 19, height: 17, seed });

    // Find player position
    let playerX = -1, playerZ = -1;
    for (let z = 0; z < maze.length; z++) {
      const x = maze[z].indexOf('P');
      if (x !== -1) {
        playerX = x;
        playerZ = z;
        break;
      }
    }

    // Flood fill from player
    const visited = new Set<string>();
    const queue = [{ x: playerX, z: playerZ }];
    visited.add(`${playerX},${playerZ}`);

    while (queue.length > 0) {
      const { x, z } = queue.shift()!;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const nz = z + dz;
        const key = `${nx},${nz}`;
        if (nx >= 0 && nx < maze[0].length && nz >= 0 && nz < maze.length &&
            maze[nz][nx] !== '#' && !visited.has(key)) {
          visited.add(key);
          queue.push({ x: nx, z: nz });
        }
      }
    }

    // Check all pellets are reachable
    for (let z = 0; z < maze.length; z++) {
      for (let x = 0; x < maze[z].length; x++) {
        const ch = maze[z][x];
        if (ch === '.' || ch === 'o' || ch === 'G') {
          expect(visited.has(`${x},${z}`)).toBe(true);
        }
      }
    }
  }
});

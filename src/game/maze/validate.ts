export function validateMaze(layout: string[]) {
  const rows = layout.length;
  const cols = Math.max(...layout.map((r) => r.length));

  const walkable = (r: number, c: number) => {
    const ch = layout[r]?.[c];
    return ch !== undefined && ch !== '#';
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
    for (const [dr, dc] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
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

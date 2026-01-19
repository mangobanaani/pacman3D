export type GhostMode = 'scatter' | 'chase' | 'frightened' | 'eaten';

export function nextMode(mode: GhostMode, elapsed: number): GhostMode {
  if (mode === 'scatter' && elapsed >= 7.0) return 'chase';
  if (mode === 'chase' && elapsed >= 20.0) return 'scatter';
  return mode;
}

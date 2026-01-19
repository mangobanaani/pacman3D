export function applyPellet(score: number, energizer = false) {
  return score + (energizer ? 50 : 10);
}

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

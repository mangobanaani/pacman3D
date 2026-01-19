import * as THREE from 'three';

export function createGhostMesh(color: number) {
  const geometry = new THREE.SphereGeometry(0.4, 48, 48);
  const material = new THREE.MeshStandardMaterial({ color });
  return new THREE.Mesh(geometry, material);
}

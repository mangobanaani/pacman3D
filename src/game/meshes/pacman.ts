import * as THREE from 'three';

export function createPacmanMesh() {
  const geometry = new THREE.SphereGeometry(0.45, 64, 64);
  const material = new THREE.MeshStandardMaterial({ color: 0xffd300 });
  return new THREE.Mesh(geometry, material);
}

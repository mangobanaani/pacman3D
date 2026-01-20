import * as THREE from 'three';

export function createGhostMesh(color: number) {
  const geometry = new THREE.SphereGeometry(0.4, 48, 48);
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.2,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

import * as THREE from 'three';

export function createPacmanMesh() {
  const geometry = new THREE.SphereGeometry(0.45, 64, 64);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffd300,
    emissive: 0xffa000,
    emissiveIntensity: 0.3,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

import * as THREE from 'three';

export function initRenderer(container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.domElement.id = 'game-canvas';
  container.appendChild(renderer.domElement);
  return renderer;
}

import * as THREE from 'three';

export function initRenderer(container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.domElement.id = 'game-canvas';
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 10, 10);
  camera.lookAt(0, 0, 0);

  container.appendChild(renderer.domElement);
  return { renderer, scene, camera };
}

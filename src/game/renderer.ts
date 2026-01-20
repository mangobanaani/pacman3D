import * as THREE from 'three';

export function initRenderer(container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.id = 'game-canvas';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a1a);

  const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(10, 15, 20);
  camera.lookAt(10, 0, 9);

  // Soft ambient light with slight blue tint (arcade feel)
  const ambient = new THREE.AmbientLight(0x4466aa, 0.4);
  scene.add(ambient);

  // Main directional light with shadows
  const directional = new THREE.DirectionalLight(0xffffff, 0.8);
  directional.position.set(10, 20, 10);
  directional.castShadow = true;
  directional.shadow.mapSize.width = 1024;
  directional.shadow.mapSize.height = 1024;
  directional.shadow.camera.near = 1;
  directional.shadow.camera.far = 50;
  directional.shadow.camera.left = -20;
  directional.shadow.camera.right = 20;
  directional.shadow.camera.top = 20;
  directional.shadow.camera.bottom = -20;
  scene.add(directional);

  // Warm fill light from opposite side
  const fillLight = new THREE.DirectionalLight(0xffaa44, 0.3);
  fillLight.position.set(-10, 10, -5);
  scene.add(fillLight);

  // Subtle rim light for depth
  const rimLight = new THREE.DirectionalLight(0x6688ff, 0.2);
  rimLight.position.set(0, 5, -15);
  scene.add(rimLight);

  // Point light following roughly where player might be (adds glow feel)
  const pointLight = new THREE.PointLight(0xffff00, 0.5, 15);
  pointLight.position.set(9, 2, 15);
  scene.add(pointLight);

  container.appendChild(renderer.domElement);
  return { renderer, scene, camera };
}

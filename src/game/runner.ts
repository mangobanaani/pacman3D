import * as THREE from 'three';

export function createGameRunner() {
  let running = false;
  let rafId = 0;

  return {
    start(scene: THREE.Scene, camera: THREE.Camera, renderer: THREE.WebGLRenderer) {
      if (running) return;
      running = true;
      const loop = () => {
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(loop);
      };
      loop();
    },
    stop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(rafId);
    },
  };
}

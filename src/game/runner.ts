import * as THREE from 'three';

export function createGameRunner() {
  let running = false;
  let rafId = 0;
  let last = 0;

  return {
    start(
      scene: THREE.Scene,
      camera: THREE.Camera,
      renderer: THREE.WebGLRenderer,
      onFrame?: (dt: number) => void
    ) {
      if (running) return;
      running = true;
      last = performance.now();
      const loop = () => {
        const now = performance.now();
        const dt = (now - last) / 1000;
        last = now;
        onFrame?.(dt);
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

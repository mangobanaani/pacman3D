export function createFixedStepLoop(onTick: (dt: number) => void, hz = 60) {
  const dt = 1 / hz;
  let accumulator = 0;

  return {
    step(deltaSeconds: number) {
      accumulator += deltaSeconds;
      while (accumulator >= dt) {
        onTick(dt);
        accumulator -= dt;
      }
    },
  };
}

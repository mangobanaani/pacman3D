import RAPIER from '@dimforge/rapier3d-compat';

let rapierPromise: Promise<typeof RAPIER> | null = null;

export async function initRapier() {
  if (!rapierPromise) {
    rapierPromise = (async () => {
      await RAPIER.init();
      return RAPIER;
    })();
  }
  return rapierPromise;
}

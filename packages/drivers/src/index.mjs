import { DriverRegistry } from '../../core/src/index.mjs';
import { HyperFramesDriver } from '../../hyperframes-driver/src/index.mjs';
import { RemotionDriver } from '../../remotion-driver/src/index.mjs';

export function createDefaultRegistry() {
  return new DriverRegistry().register(new HyperFramesDriver()).register(new RemotionDriver());
}

export async function detectDrivers(projectPath) {
  const registry = createDefaultRegistry();
  const matches = await registry.detect(projectPath);
  return matches.map((driver) => driver.id);
}

export async function resolveDriver(projectPath) {
  return createDefaultRegistry().resolve(projectPath);
}

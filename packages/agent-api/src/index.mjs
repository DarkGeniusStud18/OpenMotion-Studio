import {resolve} from 'node:path';
import {createDefaultRegistry} from '../../drivers/src/index.mjs';
import {RenderQueue} from '../../render-service/src/index.mjs';

export function createAgentApi({root = process.cwd(), queue = new RenderQueue()} = {}) {
  const registry = createDefaultRegistry();
  const projectRoot = resolve(root);
  return {
    queue,
    async health() { return {name: 'openmotion-agent-api', version: 1, local: true}; },
    async detect(projectPath = '.') {
      const path = resolve(projectRoot, projectPath);
      const drivers = await registry.detect(path);
      return {path, drivers: drivers.map(({id}) => id)};
    },
    async inspect(projectPath = '.', nodeId) {
      const path = resolve(projectRoot, projectPath);
      const driver = await registry.resolve(path);
      if (!driver) throw new Error(`No driver detected for ${projectPath}`);
      const scene = await driver.load(path);
      return {scene, inspection: await driver.inspect(nodeId)};
    },
    enqueueRender(request) { return queue.enqueue(request); },
    getRender(id) { return queue.get(id); },
    listRenders() { return queue.list(); },
  };
}

import { access, readFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { join, resolve } from 'node:path';
import { MotionDriver, createSceneMetadata } from '../../core/src/index.mjs';

const MANIFEST = 'openmotion.scene.json';

export class HyperFramesDriver extends MotionDriver {
  constructor() { super('hyperframes'); }

  async detect(projectPath) {
    const root = resolve(projectPath);
    return fileExists(join(root, 'hyperframes.json')) && fileExists(join(root, MANIFEST));
  }

  async load(projectPath) {
    this.projectPath = resolve(projectPath);
    const manifest = JSON.parse(await readFile(join(this.projectPath, MANIFEST), 'utf8'));
    return createSceneMetadata({ ...manifest, driver: 'hyperframes' });
  }

  async seek(frame) {
    if (!Number.isInteger(frame) || frame < 0) throw new TypeError('HyperFrames frame must be a non-negative integer');
    return { frame };
  }

  async inspect(nodeId) {
    const scene = await this.load(this.projectPath);
    const layer = nodeId ? scene.layers.find((item) => item.id === nodeId) : null;
    return { driver: this.id, nodeId: nodeId ?? null, layer: layer ?? null, layers: nodeId ? undefined : scene.layers, source: `${this.projectPath}/index.html`, editableProps: {x: {type: 'number', min: 0, max: scene.width}, y: {type: 'number', min: 0, max: scene.height}, width: {type: 'number', min: 1, max: scene.width}, height: {type: 'number', min: 1, max: scene.height}, opacity: {type: 'number', min: 0, max: 1}}, inspectedAt: new Date().toISOString() };
  }

  async capture(frame, options = {}) {
    return { frame, format: options.format ?? 'png', status: 'capture-service-required' };
  }

  async render(options = {}) {
    return { id: options.id ?? `hyperframes-${Date.now()}`, status: 'queued', progress: 0, driver: this.id, options };
  }

}

async function fileExists(filePath) {
  try { await access(filePath, constants.F_OK); return true; } catch { return false; }
}

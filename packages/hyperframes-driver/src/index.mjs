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
    const root = resolve(projectPath);
    const manifest = JSON.parse(await readFile(join(root, MANIFEST), 'utf8'));
    return createSceneMetadata({ ...manifest, driver: 'hyperframes' });
  }

  async seek(frame) {
    if (!Number.isInteger(frame) || frame < 0) throw new TypeError('HyperFrames frame must be a non-negative integer');
    return { frame };
  }

  async inspect(nodeId) {
    return { nodeId: nodeId ?? null, source: 'hyperframes', status: 'preview-inspection-required' };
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

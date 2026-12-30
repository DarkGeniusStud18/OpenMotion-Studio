import { access, readFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { basename, join, resolve } from 'node:path';

export const DRIVER_IDS = Object.freeze({ HYPERFRAMES: 'hyperframes', REMOTION: 'remotion' });
export const RENDER_STATUSES = Object.freeze(['queued', 'running', 'complete', 'failed', 'cancelled']);
export const ARTIFACT_KINDS = Object.freeze(['frame', 'render']);

export class MotionDriver {
  constructor(id) { this.id = id; }
  async detect() { throw new Error(`${this.id} driver must implement detect(projectPath)`); }
  async load() { throw new Error(`${this.id} driver must implement load(projectPath)`); }
  async seek() { throw new Error(`${this.id} driver must implement seek(frame)`); }
  async inspect() { throw new Error(`${this.id} driver must implement inspect(nodeId)`); }
  async capture() { throw new Error(`${this.id} driver must implement capture(frame, options)`); }
  async render() { throw new Error(`${this.id} driver must implement render(options)`); }
}

export class DriverRegistry {
  #drivers = new Map();
  register(driver) {
    if (!driver?.id || typeof driver.detect !== 'function') throw new TypeError('A driver needs an id and a detect(projectPath) method');
    if (this.#drivers.has(driver.id)) throw new Error(`Driver already registered: ${driver.id}`);
    this.#drivers.set(driver.id, driver);
    return this;
  }
  get(id) { return this.#drivers.get(id); }
  list() { return [...this.#drivers.values()]; }
  async detect(projectPath) {
    const matches = [];
    for (const driver of this.#drivers.values()) if (await driver.detect(projectPath)) matches.push(driver);
    return matches;
  }
  async resolve(projectPath) {
    const matches = await this.detect(projectPath);
    if (matches.length === 0) return null;
    if (matches.length > 1) throw new Error(`Multiple motion drivers detected: ${matches.map(({ id }) => id).join(', ')}`);
    return matches[0];
  }
}

export function createRenderJob(input = {}) {
  const status = input.status ?? 'queued';
  if (!RENDER_STATUSES.includes(status)) throw new Error(`Unknown render status: ${status}`);
  return { id: input.id ?? `render-${Date.now()}`, status, progress: clampProgress(input.progress ?? 0), ...(input.output ? { output: input.output } : {}), ...(input.error ? { error: input.error } : {}) };
}

export function createArtifact(input = {}) {
  if (!ARTIFACT_KINDS.includes(input.kind)) throw new Error(`Unknown artifact kind: ${input.kind}`);
  if (!Number.isInteger(input.frame) || input.frame < 0) throw new TypeError('Artifact frame must be a non-negative integer');
  return Object.freeze({id: input.id ?? `artifact-${Date.now()}`, kind: input.kind, format: input.format ?? 'png', frame: input.frame, path: input.path ?? null, status: input.status ?? 'planned'});
}

export function createSceneMetadata(input) {
  for (const field of ['id', 'name', 'width', 'height', 'fps', 'durationInFrames', 'driver', 'layers']) {
    if (input?.[field] === undefined) throw new TypeError(`Scene metadata is missing: ${field}`);
  }
  if (!Number.isInteger(input.width) || input.width <= 0) throw new TypeError('Scene width must be a positive integer');
  if (!Number.isInteger(input.height) || input.height <= 0) throw new TypeError('Scene height must be a positive integer');
  if (!Number.isInteger(input.fps) || input.fps <= 0) throw new TypeError('Scene fps must be a positive integer');
  if (!Number.isInteger(input.durationInFrames) || input.durationInFrames <= 0) throw new TypeError('Scene durationInFrames must be a positive integer');
  return Object.freeze({ ...input, layers: [...input.layers] });
}

export function applySafePropsPatch(current, schema, patch) {
  if (!schema || typeof schema !== 'object') throw new TypeError('A props schema is required');
  for (const [key, value] of Object.entries(patch ?? {})) {
    const rule = schema[key];
    if (!rule) throw new Error(`Property is not editable: ${key}`);
    if (rule.type === 'number' && (!Number.isFinite(value) || (rule.min !== undefined && value < rule.min) || (rule.max !== undefined && value > rule.max))) {
      throw new TypeError(`Invalid numeric property: ${key}`);
    }
    if (rule.type === 'string' && typeof value !== 'string') throw new TypeError(`Invalid string property: ${key}`);
    if (rule.type === 'boolean' && typeof value !== 'boolean') throw new TypeError(`Invalid boolean property: ${key}`);
  }
  return Object.freeze({ ...current, ...patch });
}

export function createOverridesDocument(input = {}) {
  return Object.freeze({
    version: 1,
    projectId: input.projectId ?? null,
    updatedAt: input.updatedAt ?? new Date().toISOString(),
    layers: Object.fromEntries(Object.entries(input.layers ?? {}).map(([id, props]) => [id, { ...props }])),
  });
}

export function mergeSceneOverrides(scene, document) {
  if (!document || document.version !== 1) return scene;
  return { ...scene, layers: scene.layers.map((layer) => ({ ...layer, props: { ...(layer.props ?? {}), ...(document.layers?.[layer.id] ?? {}) } })) };
}

export async function detectProject(projectPath) {
  const root = resolve(projectPath);
  const packageJson = await readJsonIfPresent(join(root, 'package.json'));
  const dependencies = { ...packageJson?.dependencies, ...packageJson?.devDependencies, ...packageJson?.peerDependencies };
  const isHyperFrames = await fileExists(join(root, 'hyperframes.json')) || Boolean(dependencies.hyperframes);
  const hasRemotionEntry = await anyFileExists(root, ['src/index.jsx', 'src/index.tsx', 'src/Root.jsx', 'src/Root.tsx']);
  return { path: root, name: packageJson?.name ?? basename(root), drivers: [...(isHyperFrames ? ['hyperframes'] : []), ...(dependencies.remotion && hasRemotionEntry ? ['remotion'] : [])], package: packageJson };
}

async function readJsonIfPresent(filePath) {
  try { return JSON.parse(await readFile(filePath, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT' || error.name === 'SyntaxError') return null; throw error; }
}
async function fileExists(filePath) {
  try { await access(filePath, constants.F_OK); return true; } catch { return false; }
}
async function anyFileExists(root, files) {
  for (const file of files) if (await fileExists(join(root, file))) return true;
  return false;
}
function clampProgress(value) {
  if (!Number.isFinite(value)) throw new TypeError('Render progress must be a finite number');
  return Math.min(1, Math.max(0, value));
}

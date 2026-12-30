import { randomUUID } from 'node:crypto';

const STATUSES = ['queued', 'running', 'complete', 'failed', 'cancelled'];

export function createRenderRequest(input = {}) {
  if (!input.driver) throw new TypeError('Render request requires a driver');
  if (!input.scenePath) throw new TypeError('Render request requires a scenePath');
  const startFrame = input.startFrame ?? 0;
  const endFrame = input.endFrame ?? null;
  if (!Number.isInteger(startFrame) || startFrame < 0) throw new TypeError('startFrame must be a non-negative integer');
  if (endFrame !== null && (!Number.isInteger(endFrame) || endFrame < startFrame)) throw new TypeError('endFrame must be an integer after startFrame');
  return Object.freeze({
    id: input.id ?? `render-${randomUUID()}`,
    driver: input.driver,
    scenePath: input.scenePath,
    output: input.output ?? 'out/openmotion-render.mp4',
    format: input.format ?? 'mp4',
    startFrame,
    endFrame,
    concurrency: input.concurrency ?? 1,
  });
}

export function createBatchManifest(input = {}) {
  if (!Array.isArray(input.jobs) || input.jobs.length === 0) throw new TypeError('A batch manifest needs at least one job');
  return Object.freeze({version: 1, id: input.id ?? `batch-${Date.now()}`, jobs: input.jobs.map((job) => createRenderRequest(job))});
}

export function expandBatch(manifest) {
  if (!manifest || manifest.version !== 1) throw new TypeError('Unsupported batch manifest version');
  return manifest.jobs.map((job) => ({...job}));
}

export function buildHyperFramesCommand(request) {
  const args = ['node_modules/.bin/hyperframes', 'render', request.scenePath];
  if (request.output) args.push('--output', request.output);
  if (request.startFrame > 0) args.push('--start-frame', String(request.startFrame));
  if (request.endFrame !== null) args.push('--end-frame', String(request.endFrame));
  return { executable: args.shift(), args, display: [args[0], ...args.slice(1).map(quoteArg)].join(' ') };
}

export class RenderQueue {
  #jobs = new Map();

  enqueue(request) {
    const normalized = createRenderRequest(request);
    const job = { ...normalized, status: 'queued', progress: 0, createdAt: new Date().toISOString() };
    this.#jobs.set(job.id, job);
    return { ...job };
  }

  get(id) { const job = this.#jobs.get(id); return job ? { ...job } : null; }
  list() { return [...this.#jobs.values()].map((job) => ({ ...job })); }

  transition(id, status, patch = {}) {
    if (!STATUSES.includes(status)) throw new Error(`Unknown render status: ${status}`);
    const current = this.#jobs.get(id);
    if (!current) throw new Error(`Unknown render job: ${id}`);
    if (current.status === 'complete' || current.status === 'failed' || current.status === 'cancelled') {
      throw new Error(`Render job is already terminal: ${id}`);
    }
    const progress = patch.progress ?? (status === 'complete' ? 1 : current.progress);
    if (!Number.isFinite(progress) || progress < 0 || progress > 1) throw new TypeError('Render progress must be between 0 and 1');
    const next = { ...current, ...patch, status, progress, updatedAt: new Date().toISOString() };
    this.#jobs.set(id, next);
    return { ...next };
  }
}

function quoteArg(value) { return /[\s"']/.test(value) ? JSON.stringify(value) : value; }

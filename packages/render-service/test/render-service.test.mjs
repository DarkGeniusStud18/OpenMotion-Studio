import assert from 'node:assert/strict';
import test from 'node:test';
import { RenderQueue, buildHyperFramesCommand, createBatchManifest, createRenderRequest, expandBatch } from '../src/index.mjs';

test('creates a reproducible HyperFrames render command', () => {
  const request = createRenderRequest({ id: 'job-1', driver: 'hyperframes', scenePath: 'scenes/openmotion-demo', output: 'out/demo.mp4', startFrame: 10, endFrame: 90 });
  assert.deepEqual(buildHyperFramesCommand(request), {
    executable: 'node_modules/.bin/hyperframes',
    args: ['render', 'scenes/openmotion-demo', '--output', 'out/demo.mp4', '--start-frame', '10', '--end-frame', '90'],
    display: 'render scenes/openmotion-demo --output out/demo.mp4 --start-frame 10 --end-frame 90',
  });
});

test('queue tracks render lifecycle and protects terminal jobs', () => {
  const queue = new RenderQueue();
  const queued = queue.enqueue({ id: 'job-2', driver: 'hyperframes', scenePath: 'scene' });
  assert.equal(queued.status, 'queued');
  assert.equal(queue.transition('job-2', 'running', { progress: 0.4 }).progress, 0.4);
  assert.equal(queue.transition('job-2', 'complete').progress, 1);
  assert.throws(() => queue.transition('job-2', 'running'), /terminal/);
});

test('rejects inverted frame ranges', () => {
  assert.throws(() => createRenderRequest({ driver: 'hyperframes', scenePath: 'scene', startFrame: 12, endFrame: 4 }), /after startFrame/);
});

test('creates and expands a deterministic batch manifest', () => {
  const batch = createBatchManifest({id: 'social-pack', jobs: [{driver: 'hyperframes', scenePath: 'scene', output: 'out/a.mp4'}, {driver: 'hyperframes', scenePath: 'scene', output: 'out/b.mp4', startFrame: 10}]});
  assert.equal(batch.jobs.length, 2);
  assert.equal(expandBatch(batch)[1].startFrame, 10);
});

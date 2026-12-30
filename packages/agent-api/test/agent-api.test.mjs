import assert from 'node:assert/strict';
import test from 'node:test';
import {createAgentApi} from '../src/index.mjs';

test('agent API exposes local health and project detection', async () => {
  const api = createAgentApi({root: process.cwd()});
  assert.deepEqual((await api.health()).local, true);
  assert.deepEqual((await api.detect('scenes/openmotion-demo')).drivers, ['hyperframes']);
});

test('agent API inspects a scene and queues a render', async () => {
  const api = createAgentApi({root: process.cwd()});
  const result = await api.inspect('scenes/openmotion-demo', 'title');
  assert.equal(result.inspection.layer.id, 'title');
  const job = api.enqueueRender({driver: 'hyperframes', scenePath: 'scenes/openmotion-demo'});
  assert.equal(api.getRender(job.id).status, 'queued');
});

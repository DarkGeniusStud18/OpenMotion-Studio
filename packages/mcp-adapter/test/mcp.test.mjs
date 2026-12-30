import assert from 'node:assert/strict';
import test from 'node:test';
import {createMcpAdapter} from '../src/index.mjs';

test('MCP adapter exposes local OpenMotion tools', async () => {
  const adapter = createMcpAdapter();
  assert.equal(adapter.listTools().length, 6);
  assert.equal((await adapter.callTool('openmotion_health')).local, true);
  assert.deepEqual((await adapter.callTool('openmotion_detect', {project: 'scenes/openmotion-demo'})).drivers, ['hyperframes']);
  assert.equal((await adapter.callTool('openmotion_inspect', {project: 'scenes/openmotion-demo', node: 'title'})).inspection.layer.id, 'title');
  assert.equal((await adapter.callTool('openmotion_capture_frame', {project: 'scenes/openmotion-demo', frame: 12})).frame, 12);
});

test('MCP adapter queues and lists renders through the same API', async () => {
  const adapter = createMcpAdapter();
  const job = await adapter.callTool('openmotion_enqueue_render', {driver: 'hyperframes', scenePath: 'scene'});
  assert.equal(job.status, 'queued');
  assert.equal((await adapter.callTool('openmotion_list_renders')).renders[0].id, job.id);
  await assert.rejects(() => adapter.callTool('not_a_tool'), /Unknown MCP tool/);
});

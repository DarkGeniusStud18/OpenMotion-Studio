import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import test from 'node:test';
import {createAgentApi, createAgentHttpHandler} from '../src/index.mjs';

test('local HTTP API serves health, inspect and render routes', async () => {
  const server = createServer(createAgentHttpHandler(createAgentApi({root: process.cwd()})));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const base = `http://127.0.0.1:${address.port}`;
  const health = await fetch(`${base}/health`).then((response) => response.json());
  assert.equal(health.local, true);
  const inspection = await fetch(`${base}/inspect?project=scenes/openmotion-demo&node=title`).then((response) => response.json());
  assert.equal(inspection.inspection.layer.id, 'title');
  const render = await fetch(`${base}/renders`, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({driver: 'hyperframes', scenePath: 'scenes/openmotion-demo'})}).then((response) => response.json());
  assert.equal(render.status, 'queued');
  const capture = await fetch(`${base}/captures`, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({project: 'scenes/openmotion-demo', frame: 42, format: 'png'})}).then((response) => response.json());
  assert.equal(capture.frame, 42);
  const renders = await fetch(`${base}/renders`).then((response) => response.json());
  assert.equal(renders.renders.length, 1);
  await new Promise((resolve) => server.close(resolve));
});

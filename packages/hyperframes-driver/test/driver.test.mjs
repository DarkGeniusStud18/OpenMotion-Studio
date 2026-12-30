import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { HyperFramesDriver } from '../src/index.mjs';

const manifest = { id: 'demo', name: 'Demo', width: 1920, height: 1080, fps: 30, durationInFrames: 300, layers: [{ id: 'title', name: 'Title', type: 'text', startFrame: 12, durationInFrames: 180 }] };

test('loads a normalized HyperFrames scene manifest', async () => {
  const root = await mkdtemp(join(tmpdir(), 'openmotion-driver-'));
  await writeFile(join(root, 'hyperframes.json'), '{}');
  await writeFile(join(root, 'openmotion.scene.json'), JSON.stringify(manifest));
  const driver = new HyperFramesDriver();
  assert.equal(await driver.detect(root), true);
  assert.deepEqual(await driver.load(root), { ...manifest, driver: 'hyperframes' });
  const inspection = await driver.inspect('title');
  assert.equal(inspection.layer.name, 'Title');
  assert.equal(inspection.source.endsWith('/index.html'), true);
  await rm(root, { recursive: true, force: true });
});

test('rejects invalid frame seeks', async () => {
  await assert.rejects(() => new HyperFramesDriver().seek(-1), /non-negative integer/);
});

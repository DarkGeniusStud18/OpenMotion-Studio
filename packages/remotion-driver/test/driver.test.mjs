import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { RemotionDriver } from '../src/index.mjs';

const manifest = { id: 'StudioIntro', name: 'Studio Intro', width: 1920, height: 1080, fps: 30, durationInFrames: 300, layers: [{ id: 'title', name: 'Text / title', type: 'text', startFrame: 0, durationInFrames: 300 }] };

test('detects and loads a Remotion project manifest', async () => {
  const root = await mkdtemp(join(tmpdir(), 'openmotion-remotion-driver-'));
  await mkdir(join(root, 'src'));
  await writeFile(join(root, 'package.json'), JSON.stringify({ dependencies: { remotion: '^4.0.0' } }));
  await writeFile(join(root, 'src/index.jsx'), 'export default {}');
  await writeFile(join(root, 'openmotion.remotion.json'), JSON.stringify(manifest));
  const driver = new RemotionDriver();
  assert.equal(await driver.detect(root), true);
  assert.deepEqual(await driver.load(root), { ...manifest, driver: 'remotion' });
  assert.equal((await driver.inspect('title')).layer.type, 'text');
  await rm(root, { recursive: true, force: true });
});

test('rejects invalid frame seeks', async () => {
  await assert.rejects(() => new RemotionDriver().seek(-1), /non-negative integer/);
});

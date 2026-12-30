import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { DriverRegistry, MotionDriver, applySafePropsPatch, createArtifact, createOverridesDocument, createRenderJob, createSceneMetadata, detectProject, mergeSceneOverrides } from '../src/index.mjs';

test('detectProject identifies HyperFrames from its config', async () => {
  const root = await mkdtemp(join(tmpdir(), 'openmotion-hyperframes-'));
  await writeFile(join(root, 'package.json'), JSON.stringify({ name: 'demo' }));
  await writeFile(join(root, 'hyperframes.json'), '{}');
  assert.deepEqual((await detectProject(root)).drivers, ['hyperframes']);
  await rm(root, { recursive: true, force: true });
});

test('detectProject identifies Remotion from dependencies and entrypoint', async () => {
  const root = await mkdtemp(join(tmpdir(), 'openmotion-remotion-'));
  await mkdir(join(root, 'src'));
  await writeFile(join(root, 'package.json'), JSON.stringify({ dependencies: { remotion: '^4.0.0' } }));
  await writeFile(join(root, 'src/index.jsx'), 'export default {}');
  assert.deepEqual((await detectProject(root)).drivers, ['remotion']);
  await rm(root, { recursive: true, force: true });
});

test('registry rejects ambiguous projects and accepts one driver', async () => {
  class FakeDriver extends MotionDriver { constructor(id, detected) { super(id); this.detected = detected; } async detect() { return this.detected; } }
  const registry = new DriverRegistry().register(new FakeDriver('one', true));
  assert.equal((await registry.resolve('/tmp/project')).id, 'one');
  registry.register(new FakeDriver('two', true));
  await assert.rejects(() => registry.resolve('/tmp/project'), /Multiple motion drivers/);
});

test('contracts normalize jobs and validate scene metadata', () => {
  const job = createRenderJob({ id: 'job', progress: 4 });
  assert.deepEqual(job, { id: 'job', status: 'queued', progress: 1 });
  const scene = createSceneMetadata({ id: 'scene', name: 'Scene', width: 1920, height: 1080, fps: 30, durationInFrames: 300, driver: 'hyperframes', layers: [] });
  assert.equal(scene.durationInFrames, 300);
  assert.throws(() => createSceneMetadata({ id: 'bad' }), /missing: name/);
});

test('safe props patches only allow typed schema properties', () => {
  const schema = { x: { type: 'number', min: 0, max: 1920 }, label: { type: 'string' } };
  assert.deepEqual(applySafePropsPatch({ x: 10, label: 'Title' }, schema, { x: 112 }), { x: 112, label: 'Title' });
  assert.throws(() => applySafePropsPatch({ x: 10 }, schema, { y: 20 }), /not editable/);
  assert.throws(() => applySafePropsPatch({ x: 10 }, schema, { x: -1 }), /Invalid numeric/);
});

test('overrides merge into a scene without replacing source metadata', () => {
  const scene = createSceneMetadata({ id: 'scene', name: 'Scene', width: 1920, height: 1080, fps: 30, durationInFrames: 300, driver: 'hyperframes', layers: [{ id: 'title', name: 'Title', props: { x: 10 } }] });
  const document = createOverridesDocument({ projectId: 'scene', layers: { title: { x: 112, opacity: 0.8 } } });
  const merged = mergeSceneOverrides(scene, document);
  assert.deepEqual(merged.layers[0].props, { x: 112, opacity: 0.8 });
  assert.equal(merged.layers[0].name, 'Title');
});

test('artifact contract validates planned frame captures', () => {
  assert.deepEqual(createArtifact({id: 'frame-10', kind: 'frame', frame: 10, path: 'out/frame-10.png'}), {id: 'frame-10', kind: 'frame', format: 'png', frame: 10, path: 'out/frame-10.png', status: 'planned'});
  assert.throws(() => createArtifact({kind: 'frame', frame: -1}), /non-negative/);
});

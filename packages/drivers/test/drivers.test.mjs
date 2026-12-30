import assert from 'node:assert/strict';
import test from 'node:test';
import { detectDrivers } from '../src/index.mjs';

test('default registry detects this HyperFrames project', async () => {
  assert.deepEqual(await detectDrivers('scenes/openmotion-demo'), ['hyperframes']);
});

test('default registry detects this Remotion project', async () => {
  assert.deepEqual(await detectDrivers('.'), ['remotion']);
});

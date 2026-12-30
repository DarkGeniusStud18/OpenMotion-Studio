import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {planOverrideWrite, readOverrides, writeOverride} from '../src/index.mjs';

const schema = {x: {type: 'number', min: 0, max: 1920}, opacity: {type: 'number', min: 0, max: 1}};

test('plans and writes a safe override document', async () => {
  const root = await mkdtemp(join(tmpdir(), 'openmotion-source-'));
  const file = join(root, 'openmotion.overrides.json');
  assert.equal(planOverrideWrite(await readOverrides(file), 'demo', 'title', schema, {x: 112}).layers.title.x, 112);
  await writeOverride(file, 'demo', 'title', schema, {opacity: 0.8});
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')).layers.title, {opacity: 0.8});
  await rm(root, {recursive: true, force: true});
});

test('rejects unsafe source bridge properties', async () => {
  assert.throws(() => planOverrideWrite({version: 1, layers: {}}, 'demo', 'title', schema, {unknown: true}), /not editable/);
  assert.throws(() => planOverrideWrite({version: 1, layers: {}}, 'demo', 'title', schema, {opacity: 2}), /Invalid numeric/);
});

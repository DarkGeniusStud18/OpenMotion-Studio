import {readFile, writeFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {applySafePropsPatch, createOverridesDocument} from '../../core/src/index.mjs';

export async function readOverrides(filePath) {
  try { return createOverridesDocument(JSON.parse(await readFile(resolve(filePath), 'utf8'))); }
  catch (error) { if (error.code === 'ENOENT') return createOverridesDocument(); throw error; }
}

export function planOverrideWrite(document, projectId, layerId, schema, patch) {
  const nextProps = applySafePropsPatch(document.layers?.[layerId] ?? {}, schema, patch);
  return createOverridesDocument({ ...document, projectId, layers: { ...(document.layers ?? {}), [layerId]: nextProps } });
}

export async function writeOverride(filePath, projectId, layerId, schema, patch) {
  const target = resolve(filePath);
  const next = planOverrideWrite(await readOverrides(target), projectId, layerId, schema, patch);
  await writeFile(target, `${JSON.stringify(next, null, 2)}\n`);
  return next;
}

export function defaultOverridesPath(projectPath) { return join(resolve(projectPath), 'openmotion.overrides.json'); }

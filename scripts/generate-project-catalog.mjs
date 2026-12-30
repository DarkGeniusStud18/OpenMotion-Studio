import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {createDefaultRegistry} from '../packages/drivers/src/index.mjs';

const root = resolve('.');
const registry = createDefaultRegistry();
const candidates = [
  {id: 'openmotion-demo', name: 'OpenMotion Demo', path: 'scenes/openmotion-demo', manifest: 'scenes/openmotion-demo/openmotion.scene.json'},
  {id: 'StudioIntro', name: 'Studio Intro', path: '.', manifest: 'openmotion.remotion.json'},
];
const projects = [];
for (const candidate of candidates) {
  const drivers = await registry.detect(join(root, candidate.path));
  if (!drivers.length) continue;
  const manifest = JSON.parse(await readFile(join(root, candidate.manifest), 'utf8'));
  projects.push({id: candidate.id, name: candidate.name, path: candidate.path, driver: drivers[0].id, width: manifest.width, height: manifest.height, fps: manifest.fps, durationInFrames: manifest.durationInFrames, layers: manifest.layers.length});
}
const catalog = {version: 1, generatedAt: new Date().toISOString(), projects};
await mkdir(join(root, 'scenes'), {recursive: true});
await writeFile(join(root, 'scenes/project-catalog.json'), `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Catalogued ${projects.length} project(s)`);

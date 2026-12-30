import {resolveDriver} from '../packages/drivers/src/index.mjs';
import {defaultOverridesPath, writeOverride} from '../packages/source-bridge/src/index.mjs';

const projectPath = process.argv[2] ?? 'scenes/openmotion-demo';
const layerId = process.argv[3];
const key = process.argv[4];
const value = Number(process.argv[5]);
if (!layerId || !key || !Number.isFinite(value)) throw new Error('Usage: npm run override -- <project> <layer> <property> <number>');
const driver = await resolveDriver(projectPath);
if (!driver) throw new Error(`No driver detected for ${projectPath}`);
const scene = await driver.load(projectPath);
const inspection = await driver.inspect(layerId);
if (!inspection.layer) throw new Error(`Unknown layer: ${layerId}`);
const document = await writeOverride(defaultOverridesPath(projectPath), scene.id, layerId, inspection.editableProps, {[key]: value});
console.log(JSON.stringify({file: defaultOverridesPath(projectPath), layerId, value: document.layers[layerId]}, null, 2));

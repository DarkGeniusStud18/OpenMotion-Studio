import {resolveDriver} from '../packages/drivers/src/index.mjs';

const projectPath = process.argv[2] ?? '.';
const nodeId = process.argv[3];
const driver = await resolveDriver(projectPath);
if (!driver) {
  console.error(`No OpenMotion driver detected for ${projectPath}`);
  process.exitCode = 1;
} else {
  const scene = await driver.load(projectPath);
  const inspection = await driver.inspect(nodeId);
  console.log(JSON.stringify({project: scene, inspection}, null, 2));
}

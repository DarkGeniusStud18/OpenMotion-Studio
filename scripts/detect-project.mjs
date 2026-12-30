import { detectDrivers } from '../packages/drivers/src/index.mjs';

const projectPath = process.argv[2] ?? '.';
const drivers = await detectDrivers(projectPath);
console.log(JSON.stringify({ projectPath, drivers }, null, 2));
if (drivers.length === 0) process.exitCode = 1;

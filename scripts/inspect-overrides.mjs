import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createOverridesDocument} from '../packages/core/src/index.mjs';

const file = process.argv[2] ?? 'scenes/openmotion-demo/openmotion.overrides.json';
const document = createOverridesDocument(JSON.parse(await readFile(resolve(file), 'utf8')));
console.log(JSON.stringify(document, null, 2));

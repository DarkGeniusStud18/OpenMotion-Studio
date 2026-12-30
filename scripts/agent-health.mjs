import {createAgentApi} from '../packages/agent-api/src/index.mjs';

console.log(JSON.stringify(await createAgentApi().health(), null, 2));

import {createServer} from 'node:http';
import {createAgentApi, createAgentHttpHandler} from '../packages/agent-api/src/index.mjs';

const port = Number(process.env.OPENMOTION_AGENT_PORT ?? 4317);
const server = createServer(createAgentHttpHandler(createAgentApi()));
server.listen(port, '127.0.0.1', () => console.log(`OpenMotion Agent API listening on http://127.0.0.1:${port}`));
process.on('SIGINT', () => server.close(() => process.exit(0)));

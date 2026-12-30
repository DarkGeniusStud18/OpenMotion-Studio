import {createMcpAdapter} from '../packages/mcp-adapter/src/index.mjs';

const adapter = createMcpAdapter();
const [tool, rawArgs = '{}'] = process.argv.slice(2);
if (!tool) {
  console.log(JSON.stringify(adapter.listTools(), null, 2));
} else {
  console.log(JSON.stringify(await adapter.callTool(tool, JSON.parse(rawArgs)), null, 2));
}

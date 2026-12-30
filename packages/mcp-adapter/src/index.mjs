import {createAgentApi} from '../../agent-api/src/index.mjs';

export const TOOLS = Object.freeze([
  {name: 'openmotion_health', description: 'Check the local OpenMotion Agent API.', inputSchema: {type: 'object', properties: {}}},
  {name: 'openmotion_detect', description: 'Detect OpenMotion drivers for a local project.', inputSchema: {type: 'object', properties: {project: {type: 'string'}}, required: ['project']}},
  {name: 'openmotion_inspect', description: 'Inspect a composition layer and its source metadata.', inputSchema: {type: 'object', properties: {project: {type: 'string'}, node: {type: 'string'}}, required: ['project']}},
  {name: 'openmotion_enqueue_render', description: 'Queue a local render job.', inputSchema: {type: 'object', properties: {driver: {type: 'string'}, scenePath: {type: 'string'}, output: {type: 'string'}}, required: ['driver', 'scenePath']}},
  {name: 'openmotion_list_renders', description: 'List local render jobs.', inputSchema: {type: 'object', properties: {}}},
  {name: 'openmotion_capture_frame', description: 'Plan a frame capture from a local composition.', inputSchema: {type: 'object', properties: {project: {type: 'string'}, frame: {type: 'number'}, format: {type: 'string'}}, required: ['project', 'frame']}},
]);

export function createMcpAdapter(api = createAgentApi()) {
  return {
    listTools() { return TOOLS; },
    async callTool(name, args = {}) {
      switch (name) {
        case 'openmotion_health': return api.health();
        case 'openmotion_detect': return api.detect(args.project);
        case 'openmotion_inspect': return api.inspect(args.project, args.node);
        case 'openmotion_enqueue_render': return api.enqueueRender(args);
        case 'openmotion_list_renders': return {renders: api.listRenders()};
        case 'openmotion_capture_frame': return api.capture(args.project, args.frame, args);
        default: { const error = new Error(`Unknown MCP tool: ${name}`); error.code = 'TOOL_NOT_FOUND'; throw error; }
      }
    },
  };
}

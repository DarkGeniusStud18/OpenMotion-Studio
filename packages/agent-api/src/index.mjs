import {resolve} from 'node:path';
import {URL} from 'node:url';
import {createDefaultRegistry} from '../../drivers/src/index.mjs';
import {RenderQueue} from '../../render-service/src/index.mjs';

export function createAgentApi({root = process.cwd(), queue = new RenderQueue()} = {}) {
  const registry = createDefaultRegistry();
  const projectRoot = resolve(root);
  return {
    queue,
    async health() { return {name: 'openmotion-agent-api', version: 1, local: true}; },
    async detect(projectPath = '.') {
      const path = resolve(projectRoot, projectPath);
      const drivers = await registry.detect(path);
      return {path, drivers: drivers.map(({id}) => id)};
    },
    async inspect(projectPath = '.', nodeId) {
      const path = resolve(projectRoot, projectPath);
      const driver = await registry.resolve(path);
      if (!driver) throw new Error(`No driver detected for ${projectPath}`);
      const scene = await driver.load(path);
      return {scene, inspection: await driver.inspect(nodeId)};
    },
    async capture(projectPath = '.', frame = 0, options = {}) {
      const path = resolve(projectRoot, projectPath);
      const driver = await registry.resolve(path);
      if (!driver) throw new Error(`No driver detected for ${projectPath}`);
      return driver.capture(frame, options);
    },
    enqueueRender(request) { return queue.enqueue(request); },
    getRender(id) { return queue.get(id); },
    listRenders() { return queue.list(); },
  };
}

export function createAgentHttpHandler(api = createAgentApi()) {
  return async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', 'http://127.0.0.1');
      const result = await routeRequest(api, request.method ?? 'GET', url, request);
      response.writeHead(result.status, {'content-type': 'application/json; charset=utf-8'});
      response.end(JSON.stringify(result.body));
    } catch (error) {
      response.writeHead(error.statusCode ?? 500, {'content-type': 'application/json; charset=utf-8'});
      response.end(JSON.stringify({error: error.message}));
    }
  };
}

async function routeRequest(api, method, url, request) {
  if (method === 'GET' && url.pathname === '/health') return {status: 200, body: await api.health()};
  if (method === 'GET' && url.pathname === '/detect') return {status: 200, body: await api.detect(url.searchParams.get('project') ?? '.')};
  if (method === 'GET' && url.pathname === '/inspect') return {status: 200, body: await api.inspect(url.searchParams.get('project') ?? '.', url.searchParams.get('node') ?? undefined)};
  if (method === 'POST' && url.pathname === '/captures') { const body = await readBody(request); return {status: 202, body: await api.capture(body.project ?? '.', body.frame ?? 0, body)}; }
  if (method === 'GET' && url.pathname === '/renders') return {status: 200, body: {renders: api.listRenders()}};
  if (method === 'POST' && url.pathname === '/renders') return {status: 201, body: api.enqueueRender(await readBody(request))};
  const error = new Error('Route not found');
  error.statusCode = 404;
  throw error;
}

async function readBody(request) {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

# OpenMotion Studio — Product Architecture

## Product statement

OpenMotion Studio is the local-first development environment for programmatic video. It connects source code, a deterministic preview canvas, a frame timeline, renderer drivers and AI tooling without turning the source into an opaque project file.

## Product surfaces

### 1. Project home

The home screen discovers scenes, recent renders, render failures and available drivers. It never requires an account for local work.

### 2. Studio workspace

The workspace has five persistent regions:

- scene/project navigator;
- isolated preview canvas;
- transport controls and frame counter;
- multi-track timeline;
- context inspector for the selected DOM/component node.

The canvas is the visual truth at the current frame. The source remains the authoring truth.

### 3. Source bridge

The source bridge opens the exact file and symbol that produced a selected node. MVP edits are inspector reads only. The first write path should be schema-driven props; AST rewriting comes after that contract is stable.

### 4. Render center

The render center exposes local presets (MP4, WebM, PNG sequence), frame ranges, concurrency, output path, logs and artifacts. A render is a reproducible command that can be copied and run headlessly.

### 5. Agent surface

The local agent API exposes project metadata, scene inspection, frame capture, lint results and render jobs. MCP is an adapter over this API, not a second business-logic implementation.

## Runtime architecture

```text
React/Vite Studio
        │  Driver protocol
        ├───────────────┬────────────────┐
        ▼               ▼                ▼
HTML/GSAP         Remotion          Future drivers
iframe            composition        Lottie / Canvas
        │               │
        └───────┬───────┘
                ▼
        Local render service
        Playwright + FFmpeg
```

### Driver contract

Every driver implements:

```ts
interface MotionDriver {
  detect(projectPath: string): Promise<boolean>;
  load(projectPath: string): Promise<SceneMetadata>;
  seek(frame: number): Promise<void>;
  inspect(nodeId?: string): Promise<InspectionResult>;
  capture(frame: number, options?: CaptureOptions): Promise<Artifact>;
  render(options: RenderOptions): Promise<RenderJob>;
}
```

The UI must depend on this interface, never on GSAP or Remotion internals directly.

## Data contracts

### Scene metadata

```ts
type SceneMetadata = {
  id: string;
  name: string;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  driver: 'hyperframes' | 'remotion' | string;
  layers: LayerMetadata[];
};
```

### Local render job

```ts
type RenderJob = {
  id: string;
  status: 'queued' | 'running' | 'complete' | 'failed' | 'cancelled';
  progress: number;
  output?: string;
  error?: string;
};
```

## Open Core / Enterprise boundary

### Apache-2.0 open core

- Studio UI;
- driver SDK and protocol;
- local project discovery;
- HyperFrames/GSAP driver;
- Remotion driver;
- local render service;
- local agent API and MCP adapter;
- schemas, examples and CLI.

### Commercial Enterprise modules

- organization identity, SSO/SAML and SCIM;
- role-based access and audit logs;
- managed asset cache and policy controls;
- distributed render workers and queue dashboard;
- batch orchestration at organization scale;
- hosted collaboration and review links;
- support contracts and SLAs.

The Enterprise layer consumes public core interfaces. It does not fork or replace the local driver protocol.

## Delivery sequence

### Milestone A — MVP

- HTML/GSAP driver;
- canvas, transport, timeline and inspector;
- HyperFrames check/render commands;
- project README and reproducible sample scene.

### Milestone B — Core SDK

- typed `@openmotion/core` package;
- driver registry and project detection;
- frame capture artifact contract;
- basic test fixtures for deterministic seeking.

Status: started. The first public package now lives at `packages/core`, with typed contracts, a driver registry, local project detection and validation tests. It is intentionally independent of the Studio UI; the next step is to move the HyperFrames demo behind this contract.

The local render boundary has also started in `packages/render-service`: requests, reproducible HyperFrames command arguments and an in-memory job lifecycle are defined without downloading or launching Chromium. Remotion parity is now represented by `packages/remotion-driver`, using an explicit `openmotion.remotion.json` manifest until composition introspection is implemented. `packages/drivers` composes both adapters into the default registry used by Project Home discovery.

The Agent Surface foundation is now in `packages/agent-api`: health, detection, inspection and render queue operations are centralized there. An MCP adapter can be added without creating a second business-logic path.

The MCP adapter now lives in `packages/mcp-adapter` and only translates tool calls to the Agent API. This keeps local business logic independent from the transport used by an AI client.

Media and batch foundations are now present: `packages/media-registry` normalizes local assets and SRT captions, while `packages/render-service` can create and expand versioned batch manifests.

The render queue now has an explicit runner with dry-run-by-default behavior, argument arrays and shell-disabled process execution for the eventual local renderer.

### Milestone C — Remotion parity

- Remotion driver;
- composition metadata discovery;
- common canvas controls;
- render logs and artifact handling.

### Milestone D — Authoring loop

- props schemas;
- safe inspector edits;
- source bridge;
- hot reload without losing the playhead.

### Milestone E — Agent and media workflows

- local MCP adapter;
- frame inspection tools;
- subtitles and audio registry;
- batch render manifests.

### Milestone F — Enterprise

- private packages under the Enterprise EULA;
- identity and teams;
- managed workers;
- governance and support tooling.

## Product rules

1. No cloud account is required to create or render locally.
2. No proprietary project file becomes the only source of truth.
3. Driver-specific behavior is isolated behind a public contract.
4. A frame number always maps to the same visual state for a deterministic scene.
5. Paid services add scale and governance; they do not gate the local open core.

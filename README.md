# OpenMotion Studio

OpenMotion Studio is a local-first visual development environment for programmatic video. It gives creative developers and AI agents a shared surface for previewing, scrubbing, inspecting and rendering HTML/CSS/GSAP scenes, while keeping the source code as the canonical source of truth.

> Status: MVP — HyperFrames/GSAP driver implemented. Remotion is installed and reserved for the next driver.

## Why OpenMotion exists

Programmatic video is powerful but fragmented. HyperFrames gives HTML/CSS/GSAP a deterministic render pipeline, while Remotion gives React compositions a mature composition model. OpenMotion adds the missing control surface:

- one local canvas for code-driven scenes;
- frame-accurate scrubbing and timeline context;
- DOM inspection from the rendered scene;
- a driver boundary that can support multiple engines;
- CLI-first rendering that can be used by developers and AI agents.

OpenMotion is an orchestration and inspection layer. It does not try to replace the rendering engines.

## Current MVP

The current vertical slice includes:

- React + Vite Studio shell;
- isolated HTML/GSAP scene canvas;
- deterministic frame messages over `postMessage`;
- play/pause, previous/next frame and timeline scrubbing;
- scene and layer list;
- DOM inspector metadata;
- HyperFrames lint and render commands;
- a sample 1920×1080 scene;
- Remotion composition dependencies and a separate Remotion test composition.

Not shipped yet: AST rewriting, audio graph, Remotion driver, MCP server, collaborative workspaces, distributed rendering and Enterprise services. The HyperFrames adapter is now separated into `packages/hyperframes-driver`; its render/capture methods remain explicit service boundaries until the local render service is implemented.

## Product foundation

The first Core SDK slice is available in [`packages/core`](packages/core). It defines the public `MotionDriver` contract, driver registry, local project detection and validated scene/render job records. The HyperFrames adapter is in [`packages/hyperframes-driver`](packages/hyperframes-driver), and the Remotion adapter is in [`packages/remotion-driver`](packages/remotion-driver).

The local Render Center foundation is in [`packages/render-service`](packages/render-service): it normalizes render requests, generates reproducible HyperFrames commands and tracks queue state. Actual browser rendering remains an explicit next integration because Chromium installation was intentionally skipped.

Built-in drivers are composed by [`packages/drivers`](packages/drivers). You can inspect a local project with `npm run detect -- scenes/openmotion-demo` or `npm run detect -- .`.

Composition inspection is available from the same boundary: `npm run inspect -- scenes/openmotion-demo title`. It returns the normalized project, selected layer, timing and source file without launching a browser.

Safe overrides are persisted separately from source code in `openmotion.overrides.json` (and locally in the Studio browser). Inspect the document with `npm run inspect:overrides`. This is the controlled bridge before any AST write support.

The safe write path is available through `npm run override -- scenes/openmotion-demo title x 140`. It writes only the override document after validating the driver schema; original scene files remain untouched.

The local Agent API foundation lives in [`packages/agent-api`](packages/agent-api). It exposes health, driver detection, composition inspection and render queue access; MCP will sit on top of this API rather than reimplementing those operations.

Start the local HTTP surface with `npm run agent:server`. It binds to `127.0.0.1:4317` and exposes `GET /health`, `GET /detect?project=...`, `GET /inspect?project=...&node=...`, and `GET|POST /renders`.

Frame captures are exposed as `POST /captures` and as the `openmotion_capture_frame` MCP tool. They currently return a planned capture descriptor; actual browser capture remains disabled until Chromium is installed.

Media workflows are defined in [`packages/media-registry`](packages/media-registry) for local audio, video, image, font and caption assets. The Render Center also supports deterministic batch manifests for multi-format exports.

The Render Center runner uses `dryRun: true` by default and never invokes a shell. Real execution is an explicit opt-in once the required browser/runtime is installed.

The MCP-shaped adapter is in [`packages/mcp-adapter`](packages/mcp-adapter). List its tools with `npm run mcp:tools`; call one locally with `npm run mcp:tools -- openmotion_inspect '{"project":"scenes/openmotion-demo","node":"title"}'`.

## Quick start

Requirements: Node.js 22+, FFmpeg and a Chromium-compatible browser for rendering.

```bash
npm install
npm run studio
```

Open `http://localhost:5173`.

## Commands

```bash
npm run studio              # OpenMotion Studio dev server
npm run studio:build       # Production build of the Studio
npm run check:hyperframes  # Lint the sample HyperFrames scene
npm run render:hyperframes # Render the sample scene to MP4
npm run remotion:studio    # Open the separate Remotion composition studio
npm run render             # Render the Remotion sample composition
```

## Repository layout

```text
studio/                     React/Vite OpenMotion interface
scenes/openmotion-demo/    HyperFrames HTML/GSAP sample and driver fixture
src/                       Remotion sample composition
docs/                      Product specification and diagrams
OPENMOTION-MVP.md          MVP boundary and protocol notes
LICENSE                    Apache License 2.0 for the open core
LICENSE-ENTERPRISE.md      Commercial licensing boundary for Enterprise modules
enterprise/                Reserved namespace for separately licensed modules
```

## Driver protocol v0

The Studio and an HTML/GSAP scene communicate through an intentionally small protocol:

### Studio → scene

- `OPENMOTION_SET_FRAME` — `{ frame, fps }`
- `OPENMOTION_SELECT` — `{ id }`

### Scene → Studio

- `OPENMOTION_SCENE_READY` — scene metadata (`id`, `fps`, `durationInFrames`)
- `OPENMOTION_INSPECT` — selected DOM node, computed bounds and opacity

This is the seam for the future `IMotionDriver` interface. A Remotion driver should expose the same operations without coupling the UI to a renderer implementation.

## Product direction

The final product is planned as two layers:

### Open Core — Apache-2.0

- local Studio shell;
- driver protocol and SDK;
- HyperFrames/GSAP driver;
- Remotion driver;
- local preview, inspection and rendering;
- CLI and agent-facing local tools;
- examples and documentation.

### Enterprise Edition — commercial EULA

- team workspaces and role-based access;
- SSO/SAML and SCIM provisioning;
- audit logs and governance policies;
- managed render workers and distributed queues;
- batch rendering at organization scale;
- managed asset proxy/cache;
- priority support and contractual SLAs.

Enterprise modules must remain in a separate package boundary and must not be imported by the Apache-licensed core.

## Development principles

1. The source code remains authoritative.
2. Every renderer must be deterministic at a requested frame.
3. The UI talks to drivers through a stable protocol.
4. Local workflows must work without an account or cloud service.
5. Enterprise services extend the open core; they do not make the local MVP unusable.

## License

The currently shipped OpenMotion source is licensed under the Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

The Enterprise boundary is described in [LICENSE-ENTERPRISE.md](LICENSE-ENTERPRISE.md). It applies only to modules explicitly marked Enterprise and distributed with a separate commercial agreement. It does not relicence third-party dependencies such as Remotion, GSAP, HyperFrames or Playwright.

## Roadmap

1. Extract a typed `@openmotion/core` driver protocol.
2. Replace the demo layer manifest with live HyperFrames timeline metadata.
3. Add editable props through a safe schema boundary.
4. Add the Remotion driver.
5. Add frame capture and a minimal local MCP server.
6. Add audio, subtitles and batch rendering.
7. Build Enterprise collaboration and managed rendering as separate packages.

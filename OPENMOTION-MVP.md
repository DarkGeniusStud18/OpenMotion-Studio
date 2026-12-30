# OpenMotion Studio — MVP

OpenMotion Studio is a local-first visual control surface for programmatic video. The code remains the source of truth; the Studio provides a deterministic canvas, frame control, timeline context and DOM inspection.

## MVP boundary

The first vertical slice is deliberately focused on one driver:

- HTML / CSS / GSAP scene loaded in an isolated iframe;
- frame-by-frame scrubbing at 30 FPS;
- playhead, transport controls and a compact layer timeline;
- DOM inspection over `postMessage`;
- HyperFrames scene checks and MP4 render commands;
- Remotion kept installed as the next driver, without pretending the adapter is finished.

## Run it

```bash
npm run studio
```

Open <http://localhost:5173>. The Studio loads `scenes/openmotion-demo/index.html` and controls its GSAP timeline through the MVP protocol.

## Validate and render

```bash
npm run studio:build
npm run check:hyperframes
npm run render:hyperframes
```

HyperFrames may need a private local cache for its browser in restricted environments. The scene itself is lint-clean; the full runtime gate depends on Chrome and filesystem permissions outside this repository.

## Driver protocol v0

The iframe accepts:

- `OPENMOTION_SET_FRAME` — `{frame, fps}`;
- `OPENMOTION_SELECT` — `{id}`.

The iframe emits:

- `OPENMOTION_SCENE_READY` — scene metadata;
- `OPENMOTION_INSPECT` — selected DOM node and computed bounds.

This protocol is intentionally small. It is the seam where a future Remotion driver can expose the same `seek`, `inspect` and `metadata` operations without changing the Studio UI.

## Next increments

1. Extract the protocol into `@openmotion/core` and add a typed driver interface.
2. Add a real HyperFrames timeline tree instead of the demo manifest.
3. Add editable props with a safe JSON schema boundary.
4. Add a Remotion driver using the same canvas contract.
5. Add frame capture and the minimal MCP server.

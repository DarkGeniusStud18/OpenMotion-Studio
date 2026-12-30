# @openmotion/core

The public, Apache-2.0 foundation shared by the OpenMotion Studio UI, local render service and future agent adapters.

This package deliberately contains contracts and discovery only. Driver implementations stay in separate packages so the UI never depends directly on HyperFrames, GSAP or Remotion internals.

Current API: `MotionDriver`, `DriverRegistry`, `detectProject()`, `createSceneMetadata()` and `createRenderJob()`.

The first adapter, [`@openmotion/hyperframes-driver`](../hyperframes-driver), loads the explicit `openmotion.scene.json` manifest beside a HyperFrames config. This keeps scene metadata inspectable and source-controlled while the runtime inspection service is being built.

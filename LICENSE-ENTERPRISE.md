# OpenMotion Studio Enterprise licensing

This file documents the intended licensing boundary. It is not a substitute for a signed commercial agreement or legal review.

## Scope

The OpenMotion core is Apache-2.0. Enterprise modules are separate, optional packages explicitly marked `Enterprise` and distributed under a commercial end-user license agreement (EULA).

The initial Enterprise feature boundary is:

- organization workspaces;
- SSO/SAML and SCIM;
- roles, permissions and audit logs;
- managed render workers and distributed queues;
- organization-scale batch rendering;
- managed asset proxy/cache;
- commercial support and service-level commitments.

## Separation rule

Enterprise code must not be silently bundled into the Apache-licensed core. It must live under the `enterprise/` namespace or in a separate private package, have its own package manifest, and carry an explicit commercial license notice.

No Enterprise implementation is included in the current MVP. This document establishes the product and repository boundary so that future commercial modules do not create ambiguity for open-core users.

## Third-party dependencies

This project does not relicense Remotion, GSAP, HyperFrames, Playwright, FFmpeg or any other dependency. Each dependency retains its own license and terms.

Before an Enterprise release, the final EULA, trademark policy, contribution policy and dependency notices must be reviewed by qualified counsel.

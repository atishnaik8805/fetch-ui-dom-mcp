# Research: MCP Cypress Bridge

This research phase resolves technical unknowns related to the implementation of the MCP server and its connection to Cypress via CDP.

## Decision: CDP Connection Strategy
- **Decision**: Use `chrome-remote-interface` to connect to the Cypress browser's debugging port.
- **Rationale**: It is a mature, lightweight library for interacting with CDP without the overhead of Puppeteer or Playwright.
- **Alternatives Considered**: 
  - Puppeteer/Playwright: Both are too heavy and might conflict with the Cypress-managed browser instance.
  - Custom WebSocket implementation: Harder to maintain and more error-prone than using an existing library.

## Decision: DOM Pruning Methodology (DTPP)
- **Decision**: Implement a recursive tree-traversal pruner that removes non-interactive nodes and non-essential attributes.
- **Rationale**: Ensures the AI only sees what it needs to interact with (buttons, links, inputs, labels) and semantic landmarks.
- **Rules**:
  - Remove `<script>`, `<style>`, `<iframe>` (after traversal), `<svg>` (keep only metadata).
  - Strip layout `<div>`s that have no relevant attributes (id, data-*, aria-*).
  - Preserve `data-cy`, `data-testid`, `aria-label`, `placeholder`, `role`.

## Decision: Multi-Frame Traversal
- **Decision**: Use the CDP `Page.getFrameTree` to identify all frames and `Runtime.evaluate` to retrieve their source.
- **Rationale**: Cypress often uses an iframe for the application under test (AUT). We must traverse these to see the actual app state.
- **Complexity**: Requires mapping frame offsets if we were doing visual clicks, but for DOM fetching, we can return a consolidated or nested tree.

## Decision: Network Idle Detection
- **Decision**: Implement a listener for `Network.requestWillBeSent` and `Network.loadingFinished`/`Network.loadingFailed`.
- **Rationale**: Allows the server to "wait" until the pending request count hits zero or a timeout is reached.
- **Timeout**: Default to 5 seconds to avoid hanging indefinitely on polling requests.

## Decision: Tech Stack Detection (Scaffolding)
- **Decision**: Analyze `package.json` for keywords (react, vue, svelte) and inspect global window objects (e.g., `__REACT_DEVTOOLS_GLOBAL_HOOK__`).
- **Rationale**: Combined file and runtime analysis provides the highest accuracy for project scaffolding.

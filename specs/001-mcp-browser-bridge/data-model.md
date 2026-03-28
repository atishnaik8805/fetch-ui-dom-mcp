# Data Model: MCP Browser Bridge

This document defines the key entities and data structures used within the bridge.

## Domain Entities

### 1. Element Selector
Represents a prioritized identifier for a DOM element.
- **Attributes**:
  - `strategy`: Tier (1: data-*, 2: semantic, 3: ID, 4: path).
  - `type`: attribute name (e.g., `data-cy`) or selector type (e.g., `css`).
  - `value`: The actual selector string (e.g., `login-submit`).
  - `score`: Priority score for sorting (lower is better).

### 2. Pruned Node
A simplified representation of a DOM element after DTPP.
- **Attributes**:
  - `tagName`: HTML tag (e.g., `BUTTON`).
  - `attributes`: Map of preserved attributes (`aria-label`, `data-cy`, etc.).
  - `children`: List of child `PrunedNode`s.
  - `isInteractive`: Boolean flag based on element type and listeners.

### 3. Frame Context
Represents a browsing context within the active tab.
- **Attributes**:
  - `id`: Unique CDP frame identifier.
  - `url`: Current URL of the frame.
  - `name`: Frame name (if available).
  - `tree`: `PrunedNode` root for this frame.

## State Transitions (MCP Connection)

| State | Event | New State | Action |
| --- | --- | --- | --- |
| `DISCONNECTED` | `STARTUP` | `POLLING` | Attempt initial CDP connection (localhost:9222). |
| `POLLING` | `CDP_TARGET_FOUND` | `CONNECTED` | Establish WebSocket; listen for network. |
| `CONNECTED` | `CDP_DISCONNECT` | `POLLING` | Log error; retry connection. |
| `CONNECTED` | `TOOL_CALL:fetch_dom`| `WAIT_IDLE` | Check network; wait for idle. |
| `WAIT_IDLE` | `IDLE_OR_TIMEOUT` | `CONNECTED` | Capture DOM and return pruned result. |

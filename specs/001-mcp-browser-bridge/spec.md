# Feature Specification: MCP Browser Bridge (fetch-ui-dom)

**Feature Branch**: `001-mcp-browser-bridge`  
**Created**: 2026-03-28  
**Status**: Updated  
**Input**: User request: "I dont wnant to extract dom from cypress , but from a running application from my browser(chrome preferably)"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Automated Context Fetching (Priority: P1)

As a developer, I want to automatically retrieve the live DOM state from a running browser (Chrome), so that I don't have to manually inspect and copy-paste HTML into my AI prompts.

**Why this priority**: Core functionality that provides the foundation for all other features.

**Independent Test**: Can be fully tested by launching Chrome with `--remote-debugging-port`, navigating to a page, and confirming the MCP server can retrieve the DOM content via a tool call.

**Acceptance Scenarios**:

1. **Given** a Chrome browser is open on a target application with remote debugging enabled, **When** the MCP server receives a fetch-dom request, **Then** it returns the current HTML content of the page.
2. **Given** the browser is disconnected or remote debugging is disabled, **When** the fetch-dom request is made, **Then** the system returns a clear error message about the connection failure.

---

### User Story 2 - DOM Pruning (DTPP) (Priority: P2)

As a developer, I want the retrieved DOM to be pruned of non-functional elements, so that I can reduce token usage and improve AI reasoning efficiency.

**Why this priority**: Essential for technical viability and token management.

**Independent Test**: Compare size (token count) of raw vs. pruned HTML from the same page.

**Acceptance Scenarios**:

1. **Given** a raw HTML document, **When** pruning is applied, **Then** the resulting payload is reduced by at least 25x while preserving interactive nodes.

---

### User Story 3 - Deterministic Selector Identification (Priority: P2)

As a developer, I want the AI to suggest selectors based on a deterministic hierarchy (data-cy, aria-label, etc.), so that my tests are more resilient to UI changes.

**Independent Test**: Verify elements with `data-*` attributes are consistently prioritized.

---

### User Story 4 - Self-Healing & Discovery (Priority: P3)

As a developer, I want the system to suggest fixes for broken selectors and find elements dynamically, so that my tests are more resilient and I can discover elements without full DOM knowledge.

**Acceptance Scenarios**:

1. **Given** a selector that no longer matches any element, **When** `diagnose_failure` is called, **Then** the system suggests the most likely replacement based on attribute similarity.
2. **Given** a partial attribute or description, **When** `find_element` is called, **Then** the system returns a list of matching elements with their deterministic selectors.

---

### Edge Cases

- **Multiple Tabs/Windows**: System identifies the "active" tab as the currently focused tab in the frontmost window.
- **Tab Switching**: If the user switches tabs *during* a `fetch_dom` call, the system MUST prompt the user for clarification before changing focus or proceeding.
- **Non-HTML Pages**: System does NOT support non-HTML content (PDFs, Settings, Extensions) and MUST return a clear error.
- **System Stability**: 
    - If a tab is crashed, the system MUST inform the user and suggest a restart.
    - If port 9222 is in use, the system MUST ask the user to terminate the conflicting process and restart the debugging port.
- **CDP Configuration**: User must launch browser with `--remote-debugging-port=9222`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST implement an MCP (Model Context Protocol) server.
- **FR-002**: System MUST connect to a running Chrome browser instance using the Chrome DevTools Protocol (CDP).
- **FR-003**: System MUST provide an MCP tool `fetch_dom`:
    - **Description**: "Captures the live DOM state from the active browser tab. Applies DTPP pruning to reduce token count (25x) while preserving interactive nodes. Keywords: DOM, HTML, Pruning, UI context."
- **FR-004**: System MUST implement DOM Tree Pruning Programming (DTPP).
- **FR-005**: System MUST enforce a deterministic selector hierarchy:
    - **Tier 1**: `data-cy`, `data-test`, `data-testid`, `id`.
    - **Tier 2**: `aria-label`, `name`, `role`, `placeholder`.
    - **Tier 3**: Unique class combinations, text content.
- **FR-006**: System MUST include a `find_element` tool:
    - **Description**: "Locates elements in the live DOM using the deterministic selector hierarchy. Ideal for finding stable targets for test automation. Keywords: Selectors, Elements, Hierarchy, Resilient."
- **FR-007**: System MUST provide a `diagnose_failure` tool:
    - **Description**: "Analyzes broken or missing selectors against the current DOM and suggests the most likely replacement based on attribute similarity. Keywords: Self-healing, Debug, Fix, Selector Recovery."
- **FR-008**: System MUST support Shadow DOM traversal.
- **FR-009**: System MUST wait for "network idle" by default:
    - **Threshold**: `networkidle0` (0 pending requests for at least 500ms).
    - **Default Timeout**: 10,000ms before falling back to current state.
- **FR-010**: System MUST automatically manage its connection to the browser CDP target (default: localhost:9222).
    - **Connection Timeout**: 2,000ms for initial handshake.
- **FR-011**: System MUST automatically traverse all frames within the active browser tab (focused tab in frontmost window).
    - **Cross-Origin Support**: Iframes from different origins MUST be included in the traversal via CDP `Target.setAutoAttach`.
- **FR-012**: System MUST support strictly sequential (one-at-a-time) access by agents.
- **FR-013**: CLI tools MUST provide machine-readable output via `--json` flag and support `--quiet` for reduced logging.
- **FR-014**: CLI tools MUST return the following standard exit codes and descriptive error strings:
    - `0`: Success.
    - `1`: Connection Failure. *Message: "Failed to connect to CDP at localhost:9222. Ensure Chrome is running with --remote-debugging-port=9222."*
    - `2`: Invalid/Malformed Selector. *Message: "Invalid selector syntax: [details]."*
    - `3`: Execution Error. *Message: "Browser target not found or tab crashed during execution."*
    - `4`: Pruning/Processing Failure. *Message: "Failed to process DOM tree: [internal error]."*
- **FR-015**: System MUST validate selector syntax before execution and return descriptive error messages for invalid selectors.
- **FR-016**: All CLI tools MUST provide a `--help` command that documents all available flags and usage examples.
- **FR-017**: The system MUST support a "Ready" state check following this manual navigation sequence:
    1. User launches Chrome with `--remote-debugging-port=9222`.
    2. User navigates to the target URL.
    3. User ensures the tab is focused/active.
    4. MCP `fetch_dom` is invoked.

### Key Entities

- **MCP Server**: The local bridge running as a process.
- **Browser Instance**: The running Chrome instance being inspected via CDP.
- **Pruned DOM**: The optimized representation of the application state.

## Success Criteria

- **SC-001**: Pruning reduces HTML token count by at least 25x.
- **SC-002**: `fetch_dom` tool returns a pruned response in under 2 seconds.

## Assumptions

- **Remote Debugging**: Chrome must be launched with `--remote-debugging-port`.
- **Node.js Environment**: Built using Node.js for the MCP server.
- **Local Execution**: Server and browser run on the same machine.

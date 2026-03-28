# MCP Tool Contracts: Browser Bridge

This document defines the JSON-RPC interface for the MCP tools.

## Tool: `fetch_dom`
Retrieves the pruned DOM of the active page.

### Request Arguments
- `timeout` (optional, number): Max time in ms to wait for network idle. Default 5000.
- `includeShadowDom` (optional, boolean): Whether to pierce shadow roots. Default true.

### Response Result
- `dom`: Stringified JSON of the `PrunedNode` tree.
- `url`: The URL of the page at the time of capture.
- `status`: "success" or "timeout_warning".

---

## Tool: `find_element`
Searches for elements based on selectors or attributes.

### Request Arguments
- `selector`: CSS selector or attribute-based query.
- `pierceShadow`: Whether to look inside shadow roots.

### Response Result
- `elements`: Array of `PrunedNode` objects found.

---

## Tool: `diagnose_failure`
Analyzes a selector failure and suggests alternatives.

### Request Arguments
- `failedSelector`: The selector that was not found.
- `expectedAttributes` (optional, object): Key-value pairs expected on the missing element.

### Response Result
- `suggestions`: Array of `ElementSelector` objects, sorted by priority.
- `analysis`: Brief explanation of what changed in the DOM.

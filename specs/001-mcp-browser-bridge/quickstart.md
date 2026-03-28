# Quickstart: MCP Cypress Bridge

Follow these steps to set up the bridge for local development.

## Prerequisites
- Node.js v20.x or higher.
- Cypress v10+ installed and running.
- A Chromium-based browser (Chrome, Edge) configured as the Cypress runner.

## Installation
1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Build the project: `npm run build`.

## Usage with Cypress
1. Launch Cypress: `npx cypress open`.
2. Select a browser and a test file.
3. Note the remote debugging port (default is usually 9222 if configured).

## Connecting the MCP Server
Add the following to your AI client configuration (e.g., Claude Desktop or VS Code MCP plugin):

```json
{
  "mcpServers": {
    "cypress-bridge": {
      "command": "node",
      "args": ["/path/to/fetch-ui-dom/dist/server/index.js"],
      "env": {
        "CYPRESS_DEBUG_PORT": "9222"
      }
    }
  }
}
```

## Available Tools
- `fetch_dom`: Retrieves the pruned DOM tree from the active Cypress window.
- `diagnose_failure`: Analyzes a failed test and suggests updated selectors.
- `scaffold_project`: Initializes a new Cypress project with optimized configurations.

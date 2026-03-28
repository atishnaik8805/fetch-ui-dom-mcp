# Implementation Plan: MCP Browser Bridge (fetch-ui-dom)

**Branch**: `001-mcp-browser-bridge` | **Date**: 2026-03-28 | **Spec**: [spec.md](spec.md)

## Summary

This feature implements an MCP server that acts as a secure, local bridge between LLMs and a running Chrome browser instance. The server uses CDP to retrieve the DOM, applies pruning (DTPP) to reduce token count, and identifies elements based on a deterministic selector hierarchy.

## Technical Context

**Language/Version**: Node.js v20+ (TypeScript 5.0+)
**Primary Dependencies**: 
- `@modelcontextprotocol/sdk`: MCP server implementation.
- `chrome-remote-interface`: Direct CDP communication.
- `jsdom`: DOM parsing and pruning.
- `commander`: CLI-first modular testing.
**Storage**: N/A (Stateless bridge).
**Testing**: 
- `vitest`: Unit testing.
- `mcp-inspector`: MCP tool testing.
**Target Platform**: Local development environments.

## Constitution Check

- [x] **Protocol-First**: Every feature is exposed as an MCP tool.
- [x] **CLI-First**: Logic for pruning and identification will be usable via CLI.
- [x] **TDD**: Vitest for unit tests; integration tests for MCP contracts.
- [x] **Observability**: Structured logs for CDP connection.
- [x] **Deterministic**: Strict selector hierarchy prioritized.

## Project Structure

### Source Code

```text
src/
├── core/                # Standalone modules (CLI-first)
│   ├── cdp-client.ts    # CDP connection and frame traversal
│   ├── dom-pruner.ts    # DTPP implementation
│   └── selector-eval.ts # Deterministic selector logic
├── server/              # MCP Server wrapper
│   ├── index.ts         # Main server entry
│   └── tools/           # Individual tool definitions (fetch_dom, etc.)
└── cli/                 # CLI entry points
    ├── fetch-cli.ts
    ├── prune-cli.ts     # Added (C1 Fix)
    └── select-cli.ts    # Added (C1 Fix)

tests/
├── unit/                # Pruning and selector logic tests
└── integration/         # MCP tool contract tests
```

**Structure Decision**: Decoupled modules with CLI entry points for each core component to satisfy the "CLI-First" constitutional principle.

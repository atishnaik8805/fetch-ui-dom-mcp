# fetch-ui-dom Constitution

## Core Principles

### I. Protocol-First (MCP)
The Model Context Protocol (MCP) is the primary interface for this project. Every feature must be exposed as a valid MCP tool. The server must strictly adhere to the MCP specification to ensure compatibility with LLMs.

### II. CLI-First & Modular Design
The core logic (DOM fetching, pruning, selector identification) must be implemented as standalone, decoupled modules. The MCP server should act as a lightweight wrapper around these modules. Every module should be executable via a CLI interface for independent testing and debugging.

### III. Test-Driven Development (TDD)
TDD is mandatory. Red-Green-Refactor cycle is strictly enforced. No implementation code should be written without a corresponding failing test. Unit tests must cover all logic, and integration tests must verify the MCP tool contracts.

### IV. Observability & Debuggability
The server must provide structured logging. Since it acts as a bridge, transparency is critical. Every interaction with the Cypress CDP must be logged in a way that allows developers to trace the source of a failure (e.g., "Network Idle timeout" or "CDP connection lost").

### V. Deterministic over Probabilistic
Avoid "AI vision" or probabilistic guesses where deterministic logic is possible. The project prioritizes strict attribute-based selectors (data-cy, aria-label) over positional or visual guesses.

## Development Workflow

- All new features start with a technical plan and a specification.
- Interface contracts (MCP tools) must be defined before implementation.
- `research.md` is used to resolve technical unknowns (e.g., CDP specifics).

## Governance
This constitution supersedes all other project practices. Amendments must be documented in the repository.

**Version**: 1.0.0 | **Ratified**: 2026-03-28 | **Last Amended**: 2026-03-28

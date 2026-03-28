---
description: "Actionable, dependency-ordered tasks for MCP Browser Bridge"
---

# Tasks: MCP Browser Bridge (fetch-ui-dom)

**Input**: Design documents from `/specs/001-mcp-browser-bridge/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), data-model.md, contracts/

**Tests**: TDD is mandatory per the project constitution.

**Organization**: Tasks are grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create project structure (src/core, src/server, src/cli, tests/unit, tests/integration)
- [X] T002 [P] Initialize Node.js project and install dependencies (@modelcontextprotocol/sdk, chrome-remote-interface, jsdom, commander, vitest)
- [X] T003 [P] Configure TypeScript in tsconfig.json and Vitest in vitest.config.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure for direct browser connection via CDP

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Implement CDP Client base for connection management in src/core/cdp-client.ts (targeting localhost:9222)
- [X] T005 [P] Implement structured logging utility in src/core/logger.ts (including CDP trace logs)
- [X] T006 Implement MCP Server skeleton with lifecycle management in src/server/index.ts
- [X] T007 [P] Implement auto-reconnect logic (polling for available CDP targets) in src/core/cdp-client.ts

**Checkpoint**: Foundation ready - connection to Chrome established.

---

## Phase 3: User Story 1 - Automated Context Fetching (Priority: P1) 🎯 MVP

**Goal**: Retrieve live DOM state from a running Chrome instance via `fetch_dom` tool.

**Independent Test**: Use `src/cli/fetch-cli.ts` to call `fetch_dom` and receive HTML from Chrome.

### Tests for User Story 1

- [X] T008 [P] [US1] Unit tests for CDP connection and frame discovery in tests/unit/cdp-client.test.ts
- [X] T009 [P] [US1] Integration test for fetch_dom tool contract in tests/integration/fetch-dom-contract.test.ts
- [X] T010 [P] [US1] Performance baseline test for fetch_dom (< 2s) in tests/integration/performance.test.ts

### Implementation for User Story 1

- [X] T011 [P] [US1] Implement frame traversal logic in src/core/cdp-client.ts
- [X] T012 [P] [US1] Implement "network idle" wait logic (FR-009) in src/core/cdp-client.ts
- [X] T013 [US1] Implement fetch_dom tool definition in src/server/tools/fetch-dom.ts
- [X] T014 [US1] Register fetch_dom tool in src/server/index.ts
- [X] T015 [P] [US1] Create CLI entry point for fetch in src/cli/fetch-cli.ts

**Checkpoint**: MVP functional - can fetch DOM from Chrome.

---

## Phase 4: User Story 2 - DOM Pruning (DTPP) (Priority: P2)

**Goal**: Prune DOM of non-functional elements to reduce token count.

**Independent Test**: Verify pruning reduction > 25x via `src/cli/prune-cli.ts`.

### Tests for User Story 2

- [X] T016 [P] [US2] Unit tests for pruning logic (layout removal, script/style stripping) in tests/unit/dom-pruner.test.ts

### Implementation for User Story 2

- [X] T017 [P] [US2] Implement DTPP pruning logic (FR-004) in src/core/dom-pruner.ts
- [X] T018 [P] [US2] Create CLI entry point for pruning in src/cli/prune-cli.ts
- [X] T019 [US2] Integrate dom-pruner.ts into fetch_dom tool in src/server/tools/fetch-dom.ts
- [X] T020 [US2] Add pruning configuration options to fetch_dom tool in src/server/tools/fetch-dom.ts

**Checkpoint**: DOM pruning active with CLI verification tool.

---

## Phase 5: User Story 3 - Deterministic Selector Identification (Priority: P2)

**Goal**: Suggest selectors based on a deterministic hierarchy.

**Independent Test**: Verify element identification via `src/cli/select-cli.ts`.

### Tests for User Story 3

- [X] T021 [P] [US3] Unit tests for selector hierarchy logic (Element Selector) in tests/unit/selector-eval.test.ts

### Implementation for User Story 3

- [X] T022 [P] [US3] Implement selector hierarchy logic (FR-005) in src/core/selector-eval.ts
- [X] T023 [P] [US3] Implement Shadow DOM traversal support (FR-008) in src/core/cdp-client.ts and src/core/selector-eval.ts
- [X] T024 [P] [US3] Create CLI entry point for element identification in src/cli/select-cli.ts
- [X] T025 [US3] Integrate selector identification into fetch_dom tool response in src/server/tools/fetch-dom.ts

**Checkpoint**: Resilience-focused selector logic implemented with CLI tool.

---

## Phase 6: User Story 4 - Self-Healing & Discovery (Priority: P3)

**Goal**: Suggest fixes for broken selectors and find elements dynamically.

**Independent Test**: Call `diagnose_failure` and `find_element` tools; verify suggestions.

### Tests for User Story 4

- [X] T026 [P] [US4] Integration test for find_element tool in tests/integration/find-element.test.ts
- [X] T026.1 [P] [US4] Unit tests for element search and filtering logic in tests/unit/selector-eval.test.ts
- [X] T027 [P] [US4] Integration test for diagnose_failure tool in tests/integration/diagnose-failure.test.ts

### Implementation for User Story 4

- [X] T028 [US4] Implement find_element tool (FR-006) in src/server/tools/find-element.ts
- [X] T029 [US4] Implement diagnose_failure tool (FR-007) in src/server/tools/diagnose-failure.ts
- [X] T030 [US4] Register new tools in src/server/index.ts

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T031 [P] Update README.md with instructions for launching Chrome with remote debugging
- [X] T032 [P] Implement performance monitoring and CDP tracing in src/core/logger.ts
- [X] T033 Run ESLint/Prettier (fix all warnings) and execute full validation suite (T008-T027)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies.
- **Foundational (Phase 2)**: Depends on Setup.
- **User Stories (Phase 3+)**: All depend on Foundational.
  - US1 (MVP) is the priority.
  - US2, US3 can run in parallel after US1 core is stable.
  - US4 depends on US3 logic.

### Parallel Opportunities

- T002-T003 (Setup)
- T005, T007 (Foundational)
- T008, T009, T010 (US1 Tests)
- T011, T012, T015 (US1 Implementation)
- T016, T018 (US2)
- T021, T023, T024 (US3)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Setup & Foundation.
2. Implement US1 (Fetch DOM from Chrome).
3. Validate via `fetch-cli.ts`.

### Incremental Delivery

1. Foundation + US1 -> Basic Bridge.
2. Add US2 -> Optimized Bridge.
3. Add US3 -> Smart Bridge.
4. Add US4 -> Discovery Bridge.

---

## Notes

- [P] tasks = different files, no direct code dependencies.
- [Story] labels ensure traceability to requirements.
- Terminology "Element Selector" is synchronized across all artifacts.
- CLI entry points are provided for each core module (cdp-client, dom-pruner, selector-eval).

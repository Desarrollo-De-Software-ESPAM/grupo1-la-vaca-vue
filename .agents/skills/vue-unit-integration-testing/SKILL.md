---
name: vue-unit-integration-testing
description: >-
  Write, organize, and verify unit and integration tests for the La Vaca Vue 3 +
  TypeScript + Vite application using Vitest and Vue Test Utils, enforcing at
  least 90% code coverage across statements, branches, functions, and lines.
  Use when adding tests, configuring Vitest coverage thresholds, or validating
  design-system components, domain services, pages, and router flows.
---

# Vue 3 Unit & Integration Testing (La Vaca)

This skill defines the standard workflow and quality bar for unit and integration testing in **La Vaca** (`Vue 3`, `TypeScript`, `Vite`, `Vue Router`, `SCSS`).

## Coverage Requirement (Mandatory)

- **Minimum coverage: 90%** across **all four metrics** (`statements`, `branches`, `functions`, `lines`).
- Coverage must be enforced in Vitest configuration (`coverage.thresholds`) using `@vitest/coverage-v8`:
  - `lines: 90`
  - `functions: 90`
  - `branches: 90`
  - `statements: 90`
- Exclude non-logic entrypoints/barrel files only when appropriate (e.g., `src/main.ts`, `env.d.ts`, `**/*.d.ts`, `**/index.ts` if pure re-exports), without hiding untested business logic or components.

## Recommended Stack & Scripts

- **Test runner:** `vitest` (`environment: 'jsdom'`)
- **Component mounting:** `@vue/test-utils`
- **Coverage provider:** `@vitest/coverage-v8`
- **Scripts in `package.json`:**
  - `test`: `vitest run`
  - `test:watch`: `vitest`
  - `test:coverage`: `vitest run --coverage`

## Test Organization & Naming

Place tests co-located next to the code or under `__tests__/` within each layer, using `*.spec.ts`:

- **Unit tests — Design System** (`src/design-system/`):
  - `atoms/*.spec.ts`: props, variants, sizes, disabled/loading states, emitted events, slots, and ARIA attributes.
  - `molecules/*.spec.ts`: composition of atoms, computed percentages/labels, and prop forwarding.
  - `organisms/*.spec.ts`: form validation, submit/select events, empty states, slots, and navigation actions.
  - `templates/*.spec.ts`: layout slots (`default`, `header`, `footer`, `actions`) and title/subtitle rendering.
- **Unit tests — Domain Services** (`src/modules/*/services/*.spec.ts`):
  - Test all exported functions (`get*`, `create*`, `update*`, `login`, `register`, `logout`, etc.).
  - Cover happy paths, validation/domain errors, duplicate/not-found cases, and `localStorage`/in-memory fallbacks.
- **Integration tests — Pages & Router** (`src/modules/*/pages/*.spec.ts`, `src/router/*.spec.ts`):
  - Mount page components with a real `createRouter({ history: createMemoryHistory(), routes })` instance (or `RouterLink` stubs only when testing isolated unit behavior).
  - Verify full user flows: initial data loading, loading/error states, form submission, service calls, and route navigation/redirects.

## Writing Clean, Reliable Tests

1. **Test behavior, not internals:** Query by visible text, roles, labels, or semantic selectors rather than internal component state.
2. **Isolate state between tests:** Reset `localStorage`, mocks (`vi.restoreAllMocks()`), and router state in `beforeEach` / `afterEach`.
3. **Avoid timers/sleeps flakiness:** Use `flushPromises()` from `@vue/test-utils` (or `vi.useFakeTimers()` when testing intentional delays).
4. **Keep strict TypeScript & lint compliance:** No `any`, type mock payloads properly, and ensure all test files pass `npm run lint` (`oxlint` + `eslint`) and `npm run build` (`vue-tsc --build`).

## Verification Checklist

Before opening a PR:

1. `npm run test:coverage` passes with **>= 90%** on statements, branches, functions, and lines.
2. `npm run build` (`vue-tsc --build` + `vite build`) exits with code `0`.
3. `npm run lint` (`oxlint` + `eslint`) exits with `0` errors and `0` warnings.

---
name: screaming-atomic-architecture
description: >-
  Enforce La Vaca's Screaming Architecture (feature/domain modules) and Atomic
  Design (design-system layers) conventions, folder structure, import boundaries,
  and component naming rules. Use when adding, moving, refactoring, or reviewing
  components, layouts, services, models, routes, or pages.
---

# Screaming Architecture & Atomic Design (La Vaca)

This skill defines the exact architectural rules for **La Vaca** so every file lives in the right place and stays clean, reusable, and scalable.

## 1. Repository Layout

```text
src/
├── assets/            # Static optimized media (e.g. hero-illustration.webp)
├── styles/            # Design tokens, reset, utilities, global entry (main.scss)
├── design-system/     # Reusable UI library (Atomic Design — domain-agnostic)
│   ├── atoms/         # BaseBadge, BaseButton, BaseChip, BaseInput, BaseLabel, ProgressBar
│   ├── molecules/     # FormField, MemberChip, VacaProgress
│   ├── organisms/     # AppFooter, LoginForm, Navbar, PoolCard, PoolList
│   └── templates/     # AuthLayout, DashboardLayout (slots only, no data/API calls)
├── modules/           # Screaming Architecture — organized by business domain
│   ├── auth/          # models/, services/, pages/, auth.routes.ts
│   ├── contributions/ # models/, services/, pages/, contributions.routes.ts
│   ├── landing/       # pages/, landing.routes.ts
│   ├── pools/         # models/, services/, components/, pages/, pools.routes.ts
│   └── profile/       # models/, services/, pages/, profile.routes.ts
└── router/            # Global route composition (index.ts)
```

## 2. Atomic Design Rules (`src/design-system/`)

1. **Atoms (`atoms/`)**: Single-purpose primitives with zero business logic. Must accept typed props, emit clean events, and use only CSS tokens from `src/styles/tokens.scss`.
2. **Molecules (`molecules/`)**: Compose 2+ atoms (e.g., `FormField` = `BaseLabel` + `BaseInput`). No API/service imports.
3. **Organisms (`organisms/`)**: Complete UI sections (e.g., `Navbar`, `AppFooter`, `PoolCard`, `PoolList`, `LoginForm`). **Never duplicate shared chrome** like headers or footers inside individual pages — reuse `Navbar` and `AppFooter`.
4. **Templates (`templates/`)**: Layout shells (`AuthLayout`, `DashboardLayout`) using **slots only** — no domain data, no router redirects, and no service imports.
5. **Barrel exports**: Export components and prop types from each layer's `index.ts`.

## 3. Screaming Architecture Rules (`src/modules/<domain>/`)

Each module represents a business capability and owns:
- `models/<domain>.model.ts`: TypeScript interfaces and DTOs.
- `services/<domain>.service.ts`: Data access / mock API logic.
- `components/`: Domain-specific UI components that should not live in `design-system/`.
- `pages/<Name>Page.vue`: Route views combining a **template** (`AuthLayout` or `DashboardLayout`), **organisms** (`Navbar`, `AppFooter`, etc.), and domain **services**.
- `<domain>.routes.ts`: Lazy-loaded route definitions registered in `src/router/index.ts`.

## 4. Import Boundaries & Page Consistency

- `design-system/` **must never import** from `modules/` or `router/`.
- `modules/<domain>/pages/*.vue` must wrap content in `AuthLayout` or `DashboardLayout`, pass `Navbar` (with `brand-to="/"`) and `AppFooter`, and center narrow containers with `width: 100%; margin-inline: auto;`.
- Always use multi-word component names (via `defineOptions({ name: '...' })` when the filename is a single word like `Navbar.vue`).
- Zero hardcoded hex colors outside `src/styles/tokens.scss`.

## 5. Checklist Before Opening a PR

1. Every new file is placed in its matching Atomic layer or domain module.
2. No duplicated headers, footers, or form primitives across pages.
3. `npm run test:coverage` passes with **>= 90%** coverage on all metrics.
4. `npm run build` and `npm run lint` exit with `0` errors and `0` warnings.

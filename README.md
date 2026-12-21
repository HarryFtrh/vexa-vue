# Vexa Dashboard — Vue 3

![CI](https://github.com/HarryFtrh/vexa-vue/actions/workflows/ci.yml/badge.svg)
![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883?logo=vuedotjs&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6?logo=typescript&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0ea5e9?logo=githubpages&logoColor=white)](https://harryftrh.github.io/vexa-vue/)

A modern, standalone **Vue 3 + Vite 8 + Tailwind CSS v4** enterprise SaaS & ERP admin dashboard template with **65 reusable UI components**, **30+ pages**, ergonomic Light / Dark / Semi-Dark themes, and zero-bloat performance.

> **[Open Live Demo →](https://harryftrh.github.io/vexa-vue/)** · Looking for the Svelte 5 version? Check out **[Vexa-Svelte](https://github.com/HarryFtrh/Vexa-Svelte)**.

---

## Preview

### Dark Mode — Analytics Dashboard

![Vexa Vue Dark Mode Analytics](docs/preview-dark.png)

### Light Mode — Data Tables (TanStack Table v9)

![Vexa Vue Light Mode Data Tables](docs/preview-light.png)

---

## Highlights

- **65 Reusable UI Components (5-Layer Architecture)** — cleanly organized into `primitives`, `navigation`, `overlays`, `widgets`, and `shells` under `src/components/ui/`, including SweetAlert-style imperative dialogs (`VDialogHost` / `dialog.*()` with `timer` auto-close & typed confirmation guards), inline feedback states (`VButton` `state` + `VStatusBar` + `VAlert` + `VToaster`), and enterprise ERP components (`VCurrencyInput`, `VOtpInput`, `VAsyncSelect`, `VTreeView`, `VDateRangePicker`, `VDocStatusBar`, `VStickyActionBar`, `VLineItemsGrid`, `VAuditDiffViewer`, `VPdfViewer`, `VBarcode`, `VBarcodeScanner`, `VDataMatrix`, `VSignaturePad`, `VQrCode`).
- **Ergonomic Theme Studio** — Light, Vuexy-inspired Dark, and Semi-Dark modes with **Native View Transitions**, 12 accent presets + custom color picker, radius & skin controls, RTL support, and a **Dynamic Font Switcher** (self-hosted `Public Sans Variable` default + on-demand `Inter`, `Geist`, `Plus Jakarta Sans`, `IBM Plex Sans`).
- **TanStack Table v9 (`VDataTable`)** — sorting, global search, column visibility, density switcher, row selection + bulk actions, CSV/Excel export, and smart ellipsis pagination.
- **Viewport-Aware Overlays (`@floating-ui/dom`)** — `VPopover`, `VDropdown`, `VTooltip`, `VSelect`, `VMultiSelect`, and `VDatePicker` automatically flip and shift so they never clip at viewport edges.
- **Smooth Micro-Interactions** — `@formkit/auto-animate` for Kanban cards & toast stacks, 60fps GPU-composited route transitions, hover route chunk prefetching, and focus-trapped modals/drawers.
- **Production-Ready Pages (30+)** — Analytics, CRM, eCommerce, Users, Roles & Permissions, Kanban, Calendar, Email, Chat, Invoice, File Manager, Indonesia Map (Leaflet), Billing, Pricing, Settings, Profile, API Keys, Audit Logs, Feature Flags, Queues Health, Auth Suite (Login with Zod v4 validation, Register, Forgot/Reset Password, 2FA), and Error Pages (`403`, `404`, `500`, `503`).
- **Hardened Quality, A11y & Testing** — `0` dependency CVEs (`npm audit`), CSP-safe HTML, `cn()` Tailwind v4 class-merge utility, floating notched-border labels enabled by default across all 9 form controls (opt-out via `:floating="false"`), default live blur validation in `VInput`, WCAG ARIA-labeled focus-trapped modals/drawers, print-ready `@media print` stylesheet (`.vexa-no-print`, `.vexa-print-only`, `.vexa-print-sheet`), native zero-dependency PWA service worker (`public/sw.js`), Vitest unit tests, and Playwright E2E suites (`e2e/responsive.spec.ts`, `e2e/critical-flows.spec.ts`).
- **Dual-Mode SDK, Session Lifecycle, CASL 7 RBAC & i18n** — built-in mock/live SDK architecture with single-flight `401` `refreshToken` queue, open-redirect-safe `?redirect=` login flow, `vexa:session-lock` lock screen modal, `@casl/ability 7` + `@casl/vue 3` (`$can`, `<Can>`) permission guards, multi-tenant switcher, and EN/ID auto-translation.
- **Vuetify-Style `VTabs` & AI-Ready Docs** — smooth GPU sliding active indicator (`pill`/`underline`, `icon`, `grow`, `vertical`, keyboard nav) plus `AGENTS.md` & `.agents/skills/vexa-template/SKILL.md` so AI coding agents immediately understand all 65 components and semantic tokens.

---

## Tech Stack

| Layer             | Technology                                                                                               |
| ----------------- | -------------------------------------------------------------------------------------------------------- |
| Framework         | Vue 3 (`<script setup>`, Composition API), Pinia 4, Vue Router 5, `@vueuse/core` 15                      |
| Build & Styling   | Vite 8, Tailwind CSS v4, Self-hosted `@fontsource-variable/public-sans`                                  |
| Data & Auth       | `@tanstack/vue-table` v9, `@tanstack/vue-query` v5, `@casl/ability` 7 + `@casl/vue` 3, `zod` v4, `dayjs` |
| Overlays & Motion | `@floating-ui/dom`, `@formkit/auto-animate`, Native View Transitions API                                 |
| Visualization     | Apache ECharts 6 (tree-shaken lazy chunks), Leaflet                                                      |
| Icons & Quality   | `@lucide/vue`, TypeScript (`vue-tsc`), ESLint, Prettier, Vitest                                          |

---

## Quick Start

### Full Version (`main`)

```bash
git clone https://github.com/HarryFtrh/vexa-vue.git
cd vexa-vue
npm install
npm run dev
```

### Starter Kit (`starter` — Clean, No Demo Pages)

Includes all 65 UI components, enterprise utilities, Theme Studio, TanStack Table v9, Floating UI, AutoAnimate, and Zod Login with all demo views stripped out:

```bash
git clone -b starter https://github.com/HarryFtrh/vexa-vue.git my-app
cd my-app
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Available Scripts

| Command                | Description                                                     |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Start Vite dev server on `http://localhost:5173`                |
| `npm run build`        | Production build to `dist/`                                     |
| `npm run preview`      | Preview production build on `http://localhost:4173`             |
| `npm run analyze`      | Build with bundle visualizer (`dist/stats.html`)                |
| `npm run typecheck`    | Run strict TypeScript check (`vue-tsc --noEmit`)                |
| `npm run lint`         | Run ESLint across the codebase                                  |
| `npm run format`       | Format files with Prettier                                      |
| `npm run format:check` | Verify Prettier formatting without writing                      |
| `npm run test`         | Run unit tests with Vitest                                      |
| `npm run check:all`    | Run `format:check`, `lint`, `typecheck`, and `test` in one pass |

---

## Environment & Live API

Copy `.env.example` to `.env` to connect the SDK to your own REST backend:

```bash
cp .env.example .env
```

Leave `VITE_API_URL` empty to run in built-in **mock mode** (zero backend required), or point it to your REST/Laravel/Go/Rust API (`VITE_API_URL=https://api.example.com`).

---

## Keyboard Shortcuts

| Shortcut        | Action                                       |
| --------------- | -------------------------------------------- |
| `⌘K` / `Ctrl+K` | Open Command Palette                         |
| `B`             | Toggle Sidebar Collapse                      |
| `T`             | Cycle Theme (`Light` / `Dark` / `Semi-Dark`) |
| `?`             | Open Keyboard Shortcuts Cheatsheet           |
| `Esc`           | Close active modal, drawer, or popover       |

---

## Project Structure

```text
src/
├── styles/              # Modular CSS: tokens.css, components.css, motion.css, main.css
├── components/
│   ├── layout/          # SidebarNav, CommandPalette, ThemePopover, TopbarMenus, TenantSwitcher
│   ├── map/             # IndonesiaMapCanvas (Leaflet)
│   ├── tables/          # MemberInspectDrawer
│   └── ui/              # 65 reusable UI components
│       ├── primitives/  # VButton, VInput, VBadge, VCard, VProgress, VSwitch, ...
│       ├── navigation/  # VBreadcrumb, VPageHeader, VPagination, VSegmented, VStepper, VTabs
│       ├── overlays/    # VModal, VDrawer, VPopover, VDropdown, VTooltip, VToaster, ...
│       ├── widgets/     # VDataTable, VSelect, VMultiSelect, VDatePicker, VEChart, VImageGallery, ...
│       └── shells/      # VAuthShell, VErrorPage
├── composables/         # useTheme, useToast, useDialog, useTenant, useAbility
├── data/                # Navigation, dashboard metrics, SaaS & app datasets
├── layouts/             # DashboardLayout
├── router/              # Lazy-loaded routes with RBAC guards
├── sdk/                 # Dual-mode API client (client.ts, enterprise.ts), RBAC ability, export, schemas
├── utils/               # theme.ts, i18n.ts (+ i18n/dictionary & lexicon), echarts, floating, focusTrap, validation
└── views/               # 30+ application views (dashboards, apps, system, ui, pages, auth, errors)
```

---

## Documentation & Governance

- [Component Cheat Sheet](docs/COMPONENTS.md) — copy-paste recipes for `dialog.*()`, `VButton` inline states, `VStatusBar`, `VDataTable`, Zod forms, and modals
- [Backend Integration Guide](docs/BACKEND_INTEGRATION.md) — switching `vexaClient` from mock mode to your REST / Laravel / Go / Node API
- [Changelog](CHANGELOG.md) — release history and upgrade notes
- [Contributing Guide](CONTRIBUTING.md) — development workflow and PR checklist
- [Security Policy](SECURITY.md) — vulnerability disclosure process
- [License](LICENSE) — MIT License

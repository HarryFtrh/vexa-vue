---
name: vexa-vue
description: >-
  Complete developer and AI reference for the Vexa Vue 3 Enterprise Admin Dashboard template
  (https://github.com/HarryFtrh/vexa-vue). Activate whenever scaffolding, building, debugging,
  or extending a Vexa Vue 3 project (main or starter branch) so you reuse all 65 V* UI components,
  Pinia 4 stores, CASL 7 RBAC, SweetAlert dialog.*(), SDK refresh queue, and semantic CSS tokens.
---

# Vexa Vue — Template Reference Skill

Use this guide as the single source of truth before creating or modifying code in this repository.
Always reuse existing `V*` components, composables, SDK helpers, and semantic CSS tokens.

## 1. Tech Stack

- **Core**: Vue 3 (`^3.5`) · TypeScript (`^6`) · Vite 8 · Tailwind CSS v4 (`@tailwindcss/vite`)
- **State & Routing**: Pinia 4 (`pinia-plugin-persistedstate`) · Vue Router 5 (`createWebHistory(BASE_URL)`)
- **Utilities & Auth**: `@vueuse/core` 15 · `@casl/ability` 7 + `@casl/vue` 3 (`$can`, `<Can>`) · Zod 4
- **Data & Charts**: TanStack Query v5 · TanStack Table v9 · TanStack Virtual v3 · ECharts 6 · Leaflet · Dexie 4
- **Documents & ERP**: `decimal.js`, `dayjs`, `papaparse`, `read-excel-file`, `write-excel-file`, `pdf-lib`, `pdfjs-dist` (lazy), `bwip-js` (lazy), `jsbarcode`, `qrcode`, `@zxing/browser`, `signature_pad`, `fast-xml-parser`, `fflate`, `diff`, `browser-image-compression`, `driver.js`
- **Icons**: `@lucide/vue` (use `<Icon name="..." />` or import icons directly from `@lucide/vue`)

## 2. Directory Map

```text
src/
├── main.ts                      # App bootstrap: Pinia, Router, VueQuery, CASL abilitiesPlugin
├── router/index.ts              # Routes + beforeEach CASL ROUTE_PERMISSIONS 403 guard
├── components/
│   ├── Icon.vue                 # Dynamic Lucide icon helper
│   ├── layout/                  # SidebarNav, TopbarMenus, SessionLockModal, CommandPalette, ThemePopover, AppearanceStudio, TenantSwitcher
│   ├── ui/                      # 65 reusable V* components (barrel: @/components/ui)
│   │   ├── primitives/          # 16 core controls
│   │   ├── navigation/          # 8 nav/header/tab controls
│   │   ├── overlays/            # 13 dialogs, drawers, popovers, toasts, status bar
│   │   ├── widgets/             # 26 enterprise data/ERP/media widgets (+ table/ sub-popovers)
│   │   └── shells/              # 2 page shells (VAuthShell, VErrorPage)
│   ├── map/                     # IndonesiaMapCanvas (Leaflet)
│   └── tables/                  # MemberInspectDrawer, VirtualEventFeed
├── stores/                      # Pinia 4 persisted stores: useAbilityStore, useNavigationStore, useThemeStore, useTenantStore
├── composables/                 # useAbility, useDialog, useToast, useTheme, useTenant, useSessionGuard, useUnsavedGuard
├── sdk/                         # vexaClient (http.ts + client.ts), ability.ts, cache.ts, export.ts, schemas.ts, tenant.ts, enterprise.ts
├── data/                        # navigation.ts, dashboards.ts, apps/{users,invoices,workspace,schedule}.ts, enterprise.ts, saas.ts, wilayah.ts
├── utils/                       # cn, validation, indoValidation, decimal, datetime, auditDiff, offlineQueue, uploadValidation, pdf, image, xmlZip, echarts, floating, focusTrap, tour, telemetry, theme/{tokens,presets}
├── styles/                      # main.css, tokens.css, presets.css, components.css, ergonomics.css, leaflet.css, keyframes.css, motion.css, print.css
└── views/                       # dashboards/, apps/, system/, pages/, ui/, auth/, errors/
```

## 3. Complete 65 UI Components Catalog (`@/components/ui`)

Import from `@/components/ui` (or directly from subfolder for minimal bundle chunks):

| Category            | Components                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Primitives (16)** | `VAvatar`, `VBadge` _(clean borderless `rounded-md` soft chips + `solid`/`dot`)_, `VButton` _(supports `state`: `'idle'\|'loading'\|'success'\|'error'` + `stateLabel`)_, `VCard`, `VCheckbox`, `VCopyButton` _(VueUse `useClipboard`)_, `VCurrencyInput`, `VInput` _(supports `revealable` password toggle & `autocomplete`)_, `VNumberInput`, `VOtpInput`, `VProgress`, `VRadioGroup`, `VSkeleton`, `VSlider`, `VSwitch`, `VTextarea` _(all 9 form controls default to `floating = true`; opt-out with `:floating="false"`)_                                                                                                                                                                                                   |
| **Navigation (8)**  | `VBreadcrumb`, `VDocStatusBar`, `VPageHeader`, `VPagination` _(range `start–end of total` + rows-per-page switcher)_, `VSegmented` _(GPU morph pill)_, `VStepper`, `VStickyActionBar`, `VTabs` _(Vuetify-style sliding indicator, `variant`: `'pill'\|'underline'`, `orientation`: `'horizontal'\|'vertical'`, `grow`, `item.icon`, keyboard nav)_                                                                                                                                                                                                                                                                                                                                                                               |
| **Overlays (13)**   | `VAlert`, `VConfirmDialog`, `VDialogHost` _(mounted once in `App.vue`)_, `VDrawer` _(teleported `z-[60]`, `w-[min(92vw,size)]`)_, `VDropdown`, `VErrorBoundary`, `VModal` _(teleported `z-[60]`, `max-h-[90dvh]`)_, `VNetworkBanner` _(VueUse `useOnline`)_, `VPopover`, `VShortcutsModal`, `VStatusBar` _(inline save/sync strip)_, `VToaster`, `VTooltip`                                                                                                                                                                                                                                                                                                                                                                      |
| **Widgets (26)**    | `VAccordion`, `VAsyncSelect`, `VAuditDiffViewer`, `VBarcode`, `VBarcodeScanner`, `VCodeBlock`, `VDataMatrix` _(lazy `bwip-js`)_, `VDataTable` _(TanStack Table v9, clean `bg-card` header, `13px` typography, sorting/filtering/rows-per-page/column toggle/saved views/CSV+XLSX export)_, `VDatePicker`, `VDateRangePicker`, `VDescriptionList`, `VEChart` _(ECharts 6)_, `VEmptyState`, `VFileUpload`, `VImageGallery`, `VLineItemsGrid` _(ERP line items + `decimal.js`)_, `VMultiSelect`, `VPdfViewer` _(lazy `pdfjs-dist`)_, `VQrCode`, `VRichEditor`, `VSearchInput`, `VSelect`, `VSignaturePad`, `VStatCard` _(mini SVG sparkline for numeric `+`/`-` trends or custom `sparkline?: number[]`)_, `VTimeline`, `VTreeView` |
| **Shells (2)**      | `VAuthShell` _(2-col split editorial typography left + flat form right, mobile-responsive `min-h-dvh`)_, `VErrorPage` _(centered calm layout with top-left brand & theme toggle)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

## 4. Composables & Global Services (`@/composables`)

- **Imperative SweetAlert Dialogs (`@/composables/useDialog`)**:
  - `await dialog.success(title, desc)` / `dialog.warning(...)` / `dialog.error(...)` / `dialog.alert({ title, tone, timer })`
  - `const ok = await dialog.confirm({ title, description, tone: 'danger', confirmText: 'Delete', requireText?: 'DELETE' })`
  - `const val = await dialog.prompt({ title, defaultValue, confirmText })`
- **Toasts (`@/composables/useToast`)**: `toast.success(...)`, `toast.error(...)`, `toast.warning(...)`, `toast.info(...)`
  - _Prefer inline feedback (`VButton :state`, `VStatusBar`, `VAlert`) for form saves; use `toast` for quick non-blocking notices and `dialog.confirm` for destructive actions._
- **Pinia 4 Stores (`@/stores`)**:
  - `useAbilityStore`: persisted CASL 7 ability state synced to `@casl/vue` (`$can`, `<Can>`).
  - `useNavigationStore`: CASL-filtered `visibleNavGroups` & `allRoutes`, persisted `expandedGroups` & `locale`, overlay toggles.
  - `useThemeStore` & `useTenantStore`: persisted theme and multi-tenant context.
- **RBAC / ABAC (`@/stores/ability` + `@casl/vue`)**:
  - `const ability = useAbilityStore()` (or `useAbility()` thin wrapper).
  - Guarded routes use Vue Router `meta: { action: 'view', subject: 'users' }` checked by `router.beforeEach` via `useAbilityStore().can(action, subject)`.
- **Theme (`@/composables/useTheme`)**: Dark/light mode, 8 color presets, 4 visual styles (`modern`, `material`, `minimal`, `glass`), RTL/LTR, density, sidebar collapse.
- **Multi-Tenant (`@/composables/useTenant`)**: Active workspace/tenant context automatically injected into `vexaClient` headers.
- **Guards**: `useSessionGuard` (idle timeout) · `useUnsavedGuard` (dirty form navigation prompt).

## 5. SDK & Utilities (`@/sdk`, `@/utils`)

- **HTTP Client & Auth Lifecycle (`@/sdk/instance`, `@/sdk/http`)**: `vexaClient` (configured with `VITE_API_URL`, `VITE_API_PREFIX`, `VITE_AUTH_PREFIX`, tenant headers, bearer token, locale, single-flight `refreshToken` queue on concurrent `401`s, and `onHttpError` 401/403/503 redirects). `LoginView` enforces safe internal `?redirect=` paths (`/^\/(?!\/)/`), and `SessionLockModal` listens to `window` event `vexa:session-lock`. See `docs/BACKEND_INTEGRATION.md`.
- **PWA & E2E**: Native zero-dependency service worker in `public/sw.js` (registered in `src/main.ts` in production only) and Playwright suites in `e2e/responsive.spec.ts` + `e2e/critical-flows.spec.ts`.
- **Exports (`@/sdk/export`)**: `exportToCsv`, `exportToXlsx`, `exportToJson`.
- **ERP & Indonesia Utilities (`@/utils`)**:
  - `decimal.ts`: exact currency/tax arithmetic with `decimal.js` (never use floating-point math for money).
  - `indoValidation.ts`: NIK, NPWP (15/16 digit), Indonesian phone, postal code validators.
  - `validation.ts`: Zod v4 form helpers (`formatZodErrors`).
  - `offlineQueue.ts`: IndexedDB offline mutation queue via Dexie.
  - `uploadValidation.ts` & `image.ts`: MIME/size checks & client-side image compression.
  - `pdf.ts` & `xmlZip.ts`: PDF merging/watermarking (`pdf-lib`) & XML/ZIP export (`fast-xml-parser`, `fflate`).
  - `auditDiff.ts`: structured JSON diff for `VAuditDiffViewer`.

## 6. Styling & Design Tokens (STRICT RULES)

- **NEVER hardcode hex colors or raw Tailwind slate/gray palettes** (e.g. `bg-white`, `text-gray-700`, `#7367f0`).
- **ALWAYS use Vexa semantic tokens** defined in `src/styles/tokens.css`:
  - Surfaces: `bg-body`, `bg-card`, `bg-subtle`, `bg-sidebar`
  - Text: `text-foreground`, `text-secondary`, `text-muted`, `text-primary`, `text-primary-foreground`
  - Borders & Brand: `border-border`, `bg-primary-gradient`, `bg-primary-soft`, `shadow-brand`, `shadow-subtle`
  - Status: `text-success`, `text-warning`, `text-danger`, `border-warning`, `bg-success/10`
- **Ergonomic Shorthands & Utilities** (`src/styles/ergonomics.css`, `components.css`, `motion.css`):
  - **Layout**: `.vexa-page`, `.vexa-stack`, `.vexa-row`, `.vexa-between`, `.vexa-kpi-grid`, `.vexa-grid-2`, `.vexa-grid-3`, `.vexa-toolbar`, `.vexa-row-item`, `.vexa-surface-subtle`, `.vexa-divider`, `.vexa-subgrid-card`, `.vexa-cq`
  - **Typography & Controls**: `.vexa-label`, `.vexa-kpi-value`, `.vexa-icon-btn`, `.vexa-field` (smart `:has()` focus/error label), `.vexa-autogrow`, `.vexa-truncate-2`, `.vexa-break-anywhere`
  - **Motion, Scroll, Print & A11y**: `.vexa-morph-pill`, `.vexa-scroll-shadow`, `.vexa-safe-bottom`, `.vexa-cv-auto`, `.vexa-reveal-on-scroll`, `.vexa-focus-ring`, `.vexa-btn-press`, `.vexa-no-scrollbar`, `.vexa-kbd`, `.vexa-no-print`, `.vexa-print-only`, `.vexa-print-sheet`, `.vexa-print-avoid-break`, `@media print`, `.vexa-skip-link`
- **Prefer `@vueuse/core` 15** (`useOnline`, `useClipboard`, `useResizeObserver`, `useDebounceFn`, `onClickOutside`, `useMediaQuery`) over manual DOM listeners.

## 7. Layout Architecture & Branch Map

- **Floating Glass Shell (`src/layouts/DashboardLayout.vue`, `SidebarNav.vue`, `TopbarMenus.vue`)**:
  - Sticky floating glassmorphic topbar (`rounded-xl bg-card/85 backdrop-blur-md`), left-aligned Spotlight Search `⌘K` + breadcrumb, borderless circular ghost actions, circular avatar with online dot, breathable sidebar rail (`lg:h-dvh`), and User/Role footer card.
- **Branches**:
  - `main`: Full showcase (36 views: Dashboards, Apps incl. Full-Page Invoice Builder, System, UI/ERP Toolkit, Auth, Errors).
  - `starter`: Clean production starter kit (`/dashboard`, `/settings`, `/auth/*`, `/errors/*`) with all 65 `V*` UI components, stores, SDK, and styles — zero demo pages and zero broken links.

## 8. Recipe: Adding a New CRUD Page

1. **Create the view** in `src/views/<section>/<Name>View.vue`:
   - Start with `<VPageHeader title="..." subtitle="...">` + action buttons in `#actions`.
   - Use `<VDataTable>` for lists, `<VModal>` or `<VDrawer>` for create/edit forms, Zod v4 for validation, `<VButton :state="...">` for save feedback, and `dialog.confirm({ tone: 'danger' })` for delete.
2. **Register route** in `src/router/index.ts` (lazy-loaded `() => import(...)`).
3. **Add sidebar entry** in `src/data/navigation.ts` (optional `permission: 'module:view'`).
4. **Add 403 guard** (if restricted) in `ROUTE_PERMISSIONS` inside `src/sdk/ability.ts`.

## 9. Verification Commands

Run before finishing any change:

```bash
npm run format        # Prettier write
npm run check:all     # format:check + eslint + vue-tsc + vitest
npm run build         # Vite production build
```

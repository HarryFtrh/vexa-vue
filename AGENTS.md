# Vexa Vue — AI Agent Instructions

This repository is the **Vexa Vue 3 Enterprise Admin Dashboard** template (Vue 3.5 · Vite 8 · Tailwind CSS v4 · Pinia 4 · Vue Router 5 · VueUse 15 · CASL 7 + `@casl/vue` 3 · TanStack Table/Query/Virtual · ECharts 6 · Zod 4).

## Before Building Anything

Read **`.agents/skills/vexa-template/SKILL.md`** first — it contains the full inventory of all **65 `V*` UI components**, composables, `@casl/ability` RBAC rules, SDK/ERP utilities, and recipes so you never reinvent existing building blocks.

## Golden Rules

1. **Reuse `V*` components first**: Import from `@/components/ui` instead of writing raw HTML inputs, modals, tables, tabs, or alerts.
2. **Use semantic CSS tokens only**: Never hardcode hex colors or `bg-white`/`text-gray-*`; use `bg-body`, `bg-card`, `bg-subtle`, `text-foreground`, `text-secondary`, `text-muted`, `border-border`, `bg-primary-gradient`, `text-primary`.
3. **Feedback conventions**: Use `VButton :state` / `VStatusBar` / `VAlert` for inline save feedback, `dialog.confirm()` (`@/composables/useDialog`) for destructive confirmations, and `toast` (`@/composables/useToast`) for brief notices.
4. **RBAC**: Check permissions via `useAbility()` (`@/composables/useAbility`) or `@casl/vue` (`$can`, `<Can>`) and register guarded routes in `ROUTE_PERMISSIONS` (`src/sdk/ability.ts`).
5. **Money math**: Always use `src/utils/decimal.ts` (`decimal.js`), never native floats.
6. **Verify before finishing**: Run `npm run format && npm run check:all && npm run build`.
